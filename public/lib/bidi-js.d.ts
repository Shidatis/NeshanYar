declare module "bidi-js" {
  type EmbeddingLevels = {
    levels: Uint8Array;

    paragraphs: {
      start: number;
      end: number;
      level: number;
    }[];
  };

  type BidiApi = {
    getEmbeddingLevels(
      text: string,
      direction?: "ltr" | "rtl",
    ): EmbeddingLevels;

    getReorderedIndices(
      text: string,
      embeddingLevels: EmbeddingLevels,
      start?: number,
      end?: number,
    ): number[];
  };

  export default function bidiFactory(): BidiApi;
}
