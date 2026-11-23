
import type {
    ItemType,
    SketchItem,
  } from "@/modules/dashboard/sketch/domain/documents";
  
  import type {
    CreateItemContext,
  } from "@/modules/dashboard/sketch/registry/ItemRegistry.types";
  
  /**
   * Tool Registry — Contracts
   *
   * مستقل از React، DOM، Canvas و Zustand.
   */
  
  export type ToolCursor =
    | "default"
    | "grab"
    | "grabbing"
    | "text"
    | "move";
  
  /**
   * ابزاری که شیء جدید ایجاد نمی‌کند.
   *
   * منطق رویدادهای Pointer بعداً
   * در لایه Canvas/Interaction تعریف می‌شود.
   */
  export interface InteractionToolDefinition {
    readonly id: string;
    readonly label: string;
    readonly kind: "interaction";
    readonly cursor: ToolCursor;
  }
  
  /**
   * ابزاری برای ساخت یک Item.
   *
   * چند ابزار می‌توانند یک itemType مشترک
   * داشته باشند.
   */
  export interface CreateItemToolDefinition {
    readonly id: string;
    readonly label: string;
    readonly kind: "create-item";
    readonly cursor: ToolCursor;
  
    readonly itemType: ItemType;
  
    createItem(
      context: CreateItemContext
    ): SketchItem;
  }
  
  export type ToolDefinition =
    | InteractionToolDefinition
    | CreateItemToolDefinition;
  