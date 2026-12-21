import type {
  ItemId,
  ItemOf,
  ItemType,
  Point,
  Size,
} from "@/modules/dashboard/sketch/domain/documents";

/**
 * اطلاعات لازم برای ایجاد یک Item.
 */
export interface CreateItemContext {
  id: ItemId;
  center: Point;
  size?: Size;
}

/**
 * تعریف مستقل یک نوع Item.
 *
 * فعلاً فقط مشخصات و ساخت داده اولیه.
 * Renderer و Geometry بعداً اضافه می‌شوند.
 */
export interface ItemDefinition<T extends ItemType = ItemType> {
  readonly type: T;

  readonly label: string;

  create(context: CreateItemContext): ItemOf<T>;
}
