import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";

export function createSketchClipboard() {
  let items: SketchItem[] = [];

  return {
    copy(nextItems: readonly SketchItem[]): boolean {
      if (nextItems.length === 0) {
        return false;
      }

      items = nextItems.map((item) => structuredClone(item));


      return true;
    },

    read(): SketchItem[] {
      return items.map((item) => structuredClone(item));
    },

    hasItems(): boolean {
      return items.length > 0;
    },

    clear(): void {
      items = [];
    },
  };
}

export type SketchClipboard = ReturnType<typeof createSketchClipboard>;
