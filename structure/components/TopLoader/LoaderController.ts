// LoaderController.ts
export class LoaderController {
  private listeners: ((progress: number | null) => void)[] = [];
  private progress: number | null = null;
  private interval: any;

  subscribe(cb: (progress: number | null) => void) {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  start() {
    if (this.progress !== null) return;
    this.progress = 0;
    this.notify();
    this.interval = setInterval(() => {
      if (this.progress !== null) {
        this.progress += Math.random() * 0.03;
        if (this.progress > 0.95) this.progress = 0.95;
        this.notify();
      }
    }, 200);
  }

  done() {
    if (this.progress === null) return;
    clearInterval(this.interval);
    this.progress = 1;
    this.notify();
    setTimeout(() => {
      this.progress = null;
      this.notify();
    }, 200);
  }

  reset() {
    clearInterval(this.interval);
    this.progress = null;
    this.notify();
  }

  isLoading(): boolean {
    return this.progress !== null;
  }

  private notify() {
    this.listeners.forEach((cb) => cb(this.progress));
  }
}

export const loaderController = new LoaderController();
