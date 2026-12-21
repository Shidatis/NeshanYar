
import type {
    ItemType,
    SketchItem,
  } from "@/modules/dashboard/sketch/domain/documents";
  
  import type {
    CreateItemContext,
    ItemDefinition,
  } from "@/modules/dashboard/sketch/registry/ItemRegistry.types";
  
  /**
   * Registry مستقل اشیا.
   *
   * هر نمونه می‌تواند مجموعه متفاوتی
   * از ItemDefinitionها داشته باشد.
   */
  export function createItemRegistry(
    definitions: readonly ItemDefinition[]
  ) {
    const registry = new Map<
      ItemType,
      ItemDefinition
    >();
  
    for (const definition of definitions) {
      if (registry.has(definition.type)) {
        throw new Error(
          `Duplicate item definition: ${definition.type}`
        );
      }
  
      registry.set(definition.type, definition);
    }
  
    return {
      /**
       * دریافت تعریف یک نوع Item.
       */
      get(type: ItemType) {
        return registry.get(type);
      },
  
      /**
       * دریافت تمام تعاریف ثبت‌شده.
       */
      getAll(): readonly ItemDefinition[] {
        return [...registry.values()];
      },
  
      /**
       * ایجاد یک Item با استفاده
       * از تعریف ثبت‌شده.
       */
      create(
        type: ItemType,
        context: CreateItemContext
      ): SketchItem {
        const definition = registry.get(type);
  
        if (!definition) {
          throw new Error(
            `Unknown item type: ${type}`
          );
        }
  
        const item = definition.create(context);
  
        if (
          item.type !== type ||
          item.id !== context.id
        ) {
          throw new Error(
            `Invalid item created: ${type}`
          );
        }
  
        return item;
      },
    };
  }
  
  export type ItemRegistry =
    ReturnType<typeof createItemRegistry>;
  