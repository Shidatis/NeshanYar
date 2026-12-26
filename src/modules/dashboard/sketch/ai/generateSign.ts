import { requestLocalDesign } from "./localDesign";
import { SendApi } from "st/constants/api";
import { api } from "st/lib/api";
import { inspectDesignGeometry } from "./designGeometry";
import { readDesignSvg } from "./design";

import { CHECK_AI_DESIGN_DIMENSIONS_AND_GEOMETRY } from "./designChecks";

export interface SignInput {
  widthCm: number;
  heightCm: number;
  businessName: string;
  businessNote: string;
  primaryColor: string | null;
  textColor?: string | null;
  logoDescription: string | null;
}

export type DesignTurn = { id: string; brief: Record<string, unknown> };

type DesignResult = {
  svg?: string;
  text?: string;
  _rawText?: string;
  responseId?: string;
  usage?: { responseId?: unknown };
};

type DesignResponse = DesignResult & { data?: DesignResult | string };

export function readBackendDesign(response: DesignResponse | string) {
  const result = typeof response === "string" ? response : response?.data ?? response;
  const text = typeof result === "string" ? result : result?.svg ?? result?.text ?? result?._rawText;
  if (typeof text !== "string" || !text.trim())
    throw new Error("پاسخ سرویس طراحی فاقد SVG است.");
  const id = typeof result === "string" ? null : result.responseId ?? result.usage?.responseId;
  return { text, responseId: typeof id === "string" ? id.trim() : null };
}

function signBrief(input: SignInput) {
  const width = Number((input.widthCm * 10).toFixed(6));
  const height = Number((input.heightCm * 10).toFixed(6));
  if (![width, height].every((n) => Number.isFinite(n) && n > 0))
    throw new Error("ابعاد تابلو معتبر نیست.");
  return {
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
}

export function designUpdate(input: SignInput, previous: DesignTurn, revision: string) {
  const changes = Object.fromEntries(
    Object.entries({ textColor: null, logoDescription: null, ...signBrief(input) })
      .filter(([key, value]) => (previous.brief[key] ?? null) !== value),
  );
  return [
    Object.keys(changes).length ? JSON.stringify(changes) : "",
    revision.trim(),
  ].filter(Boolean).join("\n");
}

export async function generateSign(
  input: SignInput,
  signal: AbortSignal,
  onRepair?: (count: number) => void,
  useLocalOpenAI = false,
  conversation?: {
    previous: DesignTurn | null;
    revision: string;
    accept: (turn: DesignTurn) => void;
  },
) {
  signal.throwIfAborted();
  const body = signBrief(input);
  const { widthMm: width, heightMm: height } = body;
  const previous = conversation?.previous;
  const update = previous ? designUpdate(input, previous, conversation.revision) : "";
  if (previous && !update) throw new Error("تغییری برای اعمال ثبت نشده است.");
  const payload = previous ? { previousResponseId: previous.id, update } : body;

  const result = useLocalOpenAI
    ? await requestLocalDesign(JSON.stringify(payload), signal)
    : readBackendDesign(await api<DesignResponse | string>(SendApi.createAiDesign, {
        method: "POST",
        body: payload,
        signal,
      }).catch((error) => {
        signal.throwIfAborted();
        throw error;
      }));
  signal.throwIfAborted();
  const turn = result.responseId ? { id: result.responseId, brief: body } : undefined;
  const svg = readDesignSvg(result.text);
  signal.throwIfAborted();
  const finish = (value: string) => {
    if (turn) conversation?.accept(turn);
    return value;
  };
  if (!CHECK_AI_DESIGN_DIMENSIONS_AND_GEOMETRY) return finish(svg);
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
  if (!repaired) return finish(svg);
  const updated = readDesignSvg(new XMLSerializer().serializeToString(root));
  onRepair?.(repaired);
  return finish(updated);
}
