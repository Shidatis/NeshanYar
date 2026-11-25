import bidiFactory from "bidi-js";

import type { ShapingDirection } from "./types";

const bidi = bidiFactory();

export type ScriptRun = {
  text: string;

  start: number;
  end: number;

  level: number;
  direction: ShapingDirection;

  script: string;
  language: string;
};

function detectScript(char: string): string | null {
  if (/\p{Script=Arabic}/u.test(char)) {
    return "Arab";
  }

  if (/\p{Script=Latin}/u.test(char)) {
    return "Latn";
  }

  return null;
}

function resolveScripts(characters: string[], levels: number[]): string[] {
  const scripts = characters.map(detectScript);

  return scripts.map((script, index) => {
    if (script) return script;

    const level = levels[index];

    for (let i = index - 1; i >= 0; i--) {
      if (levels[i] !== level) break;

      if (scripts[i]) {
        return scripts[i];
      }
    }

    for (let i = index + 1; i < scripts.length; i++) {
      if (levels[i] !== level) break;

      if (scripts[i]) {
        return scripts[i];
      }
    }

    return level % 2 === 0 ? "Latn" : "Arab";
  });
}

export function resolveScriptRuns(
  text: string,
  baseDirection?: ShapingDirection,
): ScriptRun[] {
  if (!text.length) return [];

  const embedding = bidi.getEmbeddingLevels(text, baseDirection);

  const characters = Array.from(text);
  const offsets: number[] = [];
  const levels: number[] = [];

  let offset = 0;

  for (const char of characters) {
    offsets.push(offset);

    levels.push(embedding.levels[offset] ?? 0);

    offset += char.length;
  }

  const scripts = resolveScripts(characters, levels);

  const runs: ScriptRun[] = [];

  characters.forEach((char, index) => {
    const start = offsets[index];
    const end = start + char.length;

    const level = levels[index];
    const script = scripts[index];

    const direction: ShapingDirection = level % 2 === 0 ? "ltr" : "rtl";

    const previous = runs.at(-1);

    if (previous && previous.level === level && previous.script === script) {
      previous.text += char;
      previous.end = end;

      return;
    }

    runs.push({
      text: char,
      start,
      end,
      level,
      direction,
      script,

      language: script === "Arab" ? "fa" : "en",
    });
  });

  const visualIndices = bidi.getReorderedIndices(text, embedding);

  const visualRanks = new Map<number, number>();

  visualIndices.forEach((index, rank) => {
    visualRanks.set(index, rank);
  });

  function getVisualRank(run: ScriptRun): number {
    let rank = Infinity;

    for (let i = run.start; i < run.end; i++) {
      rank = Math.min(rank, visualRanks.get(i) ?? Infinity);
    }

    return rank;
  }

  return runs.sort((a, b) => getVisualRank(a) - getVisualRank(b));
}
