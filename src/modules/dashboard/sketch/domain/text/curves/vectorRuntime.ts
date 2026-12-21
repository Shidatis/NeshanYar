type VectorRuntimeWindow = Window & {
  opentype?: {
    parse: (buffer: ArrayBuffer, options?: { lowMemory?: boolean }) => unknown;
  };

  DesignHarfBuzz?: {
    ready: () => Promise<unknown>;
  };
};

const scripts = new Map<string, Promise<void>>();

export function loadScript(src: string): Promise<void> {
  const cached = scripts.get(src);

  if (cached) return cached;

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");

    script.src = src;
    script.async = false;

    script.onload = () => resolve();

    script.onerror = () => {
      script.remove();
      reject(new Error(`Failed to load: ${src}`));
    };

    document.head.appendChild(script);
  });

  scripts.set(src, promise);

  void promise.catch(() => {
    scripts.delete(src);
  });

  return promise;
}

export async function loadOpenType() {
  const runtime = window as VectorRuntimeWindow;

  if (!runtime.opentype) {
    await loadScript("/lib/opentype.js/opentype.min.js");
  }

  if (!runtime.opentype) {
    throw new Error("OpenType.js is not available.");
  }

  return runtime.opentype;
}

export async function loadHarfBuzz() {
  const runtime = window as VectorRuntimeWindow;

  if (!runtime.DesignHarfBuzz) {
    await loadScript("/lib/harfbuzzjs/hb.js");
    await loadScript("/lib/harfbuzzjs/hbjs.js");
    await loadScript("/lib/harfbuzzjs/design-harfbuzz.js");
  }

  if (!runtime.DesignHarfBuzz) {
    throw new Error("HarfBuzz is not available.");
  }

  return runtime.DesignHarfBuzz.ready();
}

async function createVectorRuntime() {
  const [opentype, harfbuzz] = await Promise.all([
    loadOpenType(),
    loadHarfBuzz(),
  ]);

  return { opentype, harfbuzz };
}

type VectorRuntime = Awaited<ReturnType<typeof createVectorRuntime>>;

let runtimePromise: Promise<VectorRuntime> | null = null;

export function loadVectorRuntime(): Promise<VectorRuntime> {
  if (!runtimePromise) {
    runtimePromise = createVectorRuntime().catch((error) => {
      runtimePromise = null;
      throw error;
    });
  }

  return runtimePromise;
}
