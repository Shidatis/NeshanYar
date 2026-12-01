"use client";

import type { Ref } from "react";
import Button from "st/components/Button";
import ActionMenu, { type ActionMenuItem } from "st/components/ActionMenu";
import RteTableColors from "./RteTableColors";
import { TABLE_THEMES } from "./table.themes";
import type { TableAction, TableContext } from "./types";
import styles from "./table.module.css";

interface Props {
  context: TableContext;
  toolbarRef: Ref<HTMLDivElement>;
  onAction: (action: TableAction, value?: string) => void;
  onDelete: () => void;
  onMenuChange: (open: boolean) => void;
  onEscape: () => void;
}

export default function RteTableToolbar({
  context,
  toolbarRef,
  onAction,
  onDelete,
  onMenuChange,
  onEscape,
}: Props) {
  const item = (
    id: TableAction,
    label: string,
    isDisabled = false,
  ): ActionMenuItem => ({
    id,
    label,
    isDisabled,
    onAction: () => onAction(id),
  });
  const menu = (label: string, items: ActionMenuItem[]) => (
    <ActionMenu
      className="max-w-[240px] py-1! [&_[role=menuitem]]:min-h-8 [&_[role=menuitem]]:px-3! [&_[role=menuitem]]:py-2! [&_[role=menuitem]]:text-xs"
      ariaLabel={label}
      trigger={
        <Button size="sm" color="ghost" className="px-2 text-xs">
          {label}
        </Button>
      }
      items={items}
      triggerProps={{ onOpenChange: onMenuChange }}
    />
  );
  return (
    <div
      ref={toolbarRef}
      role="group"
      aria-label="ویرایش جدول"
      dir="rtl"
      className={styles.toolbar}
      style={{ top: context.top, left: context.left, maxWidth: context.width }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onEscape();
        }
      }}
    >
      {menu("سطر", [
        item("tableaddrowbefore", "افزودن سطر قبل"),
        item("tableaddrowafter", "افزودن سطر بعد"),
        item("tablebinrow", "حذف سطر فعلی"),
      ])}
      {menu("ستون", [
        item("tableaddcolumnbefore", "افزودن ستون قبل"),
        item("tableaddcolumnafter", "افزودن ستون بعد"),
        item("tablebincolumn", "حذف ستون فعلی"),
      ])}
      {menu("سلول", [
        item("tablemerge", "ادغام سلول‌های انتخاب‌شده", !context.canMerge),
        item("split", "جداسازی سلول‌های ادغام‌شده", !context.canSplit),
      ])}
      {menu("تراز", [
        item("justifyright", "تراز به راست"),
        item("justifycenter", "تراز وسط"),
        item("justifyleft", "تراز به چپ"),
        item("top", "تراز عمودی بالا"),
        item("middle", "تراز عمودی وسط"),
        item("bottom", "تراز عمودی پایین"),
      ])}
      {menu(
        "تم",
        TABLE_THEMES.map((theme) => ({
          id: `theme-${theme.id}`,
          label:
            context.theme === theme.id
              ? `✓ ${theme.label}`
              : theme.label,
          onAction: () => onAction("setTheme", theme.id),
        })),
      )}
      {menu("جدول", [
        item("roundedCorners", "گوشه‌های گرد"),
        item("squareCorners", "گوشه‌های تیز"),
        item(
          "tableheaderrow",
          context.header ? "غیرفعال کردن سطر عنوان" : "فعال کردن سطر عنوان",
          !context.canHeader,
        ),
        item(
          "equalColumns",
          context.equalColumns ? "عرض خودکار ستون‌ها" : "عرض یکسان ستون‌ها",
        ),
        {
          id: "delete",
          label: "حذف کامل جدول",
          tone: "danger",
          onAction: onDelete,
        },
      ])}
      <RteTableColors
        context={context}
        onAction={onAction}
        onOpenChange={onMenuChange}
        onDelete={onDelete}
      />
    </div>
  );
}
