import { requestLocalDesign } from "./localDesign";
import { SendApi } from "st/constants/api";
import { api } from "st/lib/api";
import { inspectDesignGeometry } from "./designGeometry";
import { readDesignSvg } from "./design";

export interface SignInput {
  widthCm: number;
  heightCm: number;
  businessName: string;
  businessNote: string;
  primaryColor: string | null;
  textColor?: string | null;
  logoDescription: string | null;
}

interface DesignResponse {
  data: { svg: string };
}

export async function generateSign(
  input: SignInput,
  signal: AbortSignal,
  onRepair?: (count: number) => void,
  useLocalOpenAI = false,
) {
  const width = Number((input.widthCm * 10).toFixed(6));
  const height = Number((input.heightCm * 10).toFixed(6));
  if (![width, height].every((n) => Number.isFinite(n) && n > 0))
    throw new Error("ابعاد تابلو معتبر نیست.");
  const body = {
    widthMm: width,
    heightMm: height,
    businessName: input.businessName.trim(),
    businessDescription: input.businessNote.trim(),
    primaryColor: input.primaryColor,
    ...(input.textColor && { textColor: input.textColor }),
    generateLogo: input.logoDescription !== null,
    ...(input.logoDescription !== null && {
      logoDescription: input.logoDescription.trim(),
    }),
  };
  signal.throwIfAborted();
  let raw: string;
  if (useLocalOpenAI) {
    raw = await requestLocalDesign(JSON.stringify(body), signal);
  } else {
    const response = await api<DesignResponse>(SendApi.createAiDesign, {
      method: "POST",
      body,
      signal,
    }).catch((error) => {
      signal.throwIfAborted();
      throw error;
    });
    signal.throwIfAborted();
    const result = response?.data;
    if (typeof result?.svg !== "string" || !result.svg.trim())
      throw new Error("پاسخ سرویس طراحی فاقد SVG است.");
    raw = result.svg;
  }
  const svg = readDesignSvg(raw);
  const root = new DOMParser().parseFromString(
    svg,
    "image/svg+xml",
  ).documentElement;
  const mm = (name: string) => {
    const value = root.getAttribute(name)?.trim();
    return value?.endsWith("mm") ? Number(value.slice(0, -2)) : NaN;
  };
  const box = root
    .getAttribute("viewBox")
    ?.trim()
    .split(/[\s,]+/)
    .map(Number);
  if (
    mm("width") !== width ||
    mm("height") !== height ||
    !box ||
    box.length !== 4 ||
    box[0] !== 0 ||
    box[1] !== 0 ||
    box[2] !== width ||
    box[3] !== height
  )
    throw new Error("ابعاد طرح دریافتی با اندازه تابلو مطابقت ندارد.");
  const repaired = await inspectDesignGeometry(root, signal);
  signal.throwIfAborted();
  if (!repaired) return svg;
  const updated = readDesignSvg(new XMLSerializer().serializeToString(root));
  onRepair?.(repaired);
  return updated;
}
