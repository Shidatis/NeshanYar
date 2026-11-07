import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

interface DuplicatePayload {
  ids: string[];
  dx: number;
  dy: number;
}

function isDuplicatePayload(value: unknown): value is DuplicatePayload {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<DuplicatePayload>;

  return (
    Array.isArray(data.ids) &&
    data.ids.every((id) => typeof id === "string" && id.length > 0) &&
    Number.isFinite(data.dx) &&
    Number.isFinite(data.dy)
  );
}

export const duplicateSelectionOperation: OperationDefinition = {
  id: "duplicate-selection",
  label: "تکثیر انتخاب‌ها",

  canExecute(context: OperationContext): boolean {
    const selected = new Set(context.selectedIds);

    return context.document.items.some((item) => selected.has(item.id));
  },

  buildChange(context, payload) {
    if (!isDuplicatePayload(payload)) {
      return null;
    }

    const selected = new Set(context.selectedIds);

    const items = context.document.items.filter((item) =>
      selected.has(item.id),
    );

    if (
      items.length === 0 ||
      payload.ids.length !== items.length ||
      new Set(payload.ids).size !== payload.ids.length
    ) {
      return null;
    }

    const existingIds = new Set(context.document.items.map((item) => item.id));

    if (payload.ids.some((id) => existingIds.has(id))) {
      return null;
    }

    return {
      add: items.map((item, index) => {
        const copy = structuredClone(item);

        copy.id = payload.ids[index];
        copy.name = item.name ? `${item.name} Copy` : undefined;

        copy.transform.e += payload.dx;
        copy.transform.f += payload.dy;

        return {
          item: copy,
        };
      }),
    };
  },
};
