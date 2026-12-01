"use client";

import { useState } from "react";
import {
  ColorPicker,
  Dialog,
  DialogTrigger,
  Popover,
} from "react-aria-components";
import { IconTrashBin } from "icons";
import Button from "st/components/Button";
import { ColorSwatch } from "st/components/Form/ColorPicker/model1/ColorSwatch";
import { ColorArea } from "st/components/Form/ColorPicker/model1/ColorArea";
import { ColorSlider } from "st/components/Form/ColorPicker/model1/ColorSlider";
import { ColorField } from "st/components/Form/ColorPicker/model1/ColorField";
import type { ColorSelectionScope } from "./table.utils";
import type { TableAction, TableContext } from "./types";
import styles from "./table.module.css";

const COLORS = [
  ["#ffffff", "سفید"],
  ["#e5e7eb", "خاکستری روشن"],
  ["#6b7280", "خاکستری"],
  ["#111827", "مشکی"],
  ["#fee2e2", "قرمز روشن"],
  ["#ef4444", "قرمز"],
  ["#ffedd5", "نارنجی روشن"],
  ["#f97316", "نارنجی"],
  ["#fef9c3", "زرد روشن"],
  ["#eab308", "زرد"],
  ["#dcfce7", "سبز روشن"],
  ["#22c55e", "سبز"],
  ["#dbeafe", "آبی روشن"],
  ["#3b82f6", "آبی"],
  ["#f3e8ff", "بنفش روشن"],
  ["#a855f7", "بنفش"],
] as const;

const SCOPES: { id: ColorSelectionScope; label: string }[] = [
  { id: "selection", label: "انتخاب" },
  { id: "rows", label: "سطر" },
  { id: "columns", label: "ستون" },
];

const colorAction = (
  target: "background" | "textColor" | "borderColor",
  scope: ColorSelectionScope,
): TableAction => {
  if (target === "borderColor") return "borderColor";
  if (target === "background") {
    if (scope === "rows") return "backgroundRows";
    if (scope === "columns") return "backgroundColumns";
    return "background";
  }
  if (scope === "rows") return "textColorRows";
  if (scope === "columns") return "textColorColumns";
  return "textColor";
};

interface Props {
  context: TableContext;
  onAction: (action: TableAction, value?: string) => void;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
}

export default function RteTableColors({
  context,
  onAction,
  onOpenChange,
  onDelete,
}: Props) {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<
    "background" | "textColor" | "borderColor"
  >("background");
  const [scope, setScope] = useState<ColorSelectionScope>("selection");
  const [draft, setDraft] = useState("#ffffff");
  const [custom, setCustom] = useState(false);
  const currentColors = {
    background: context.backgroundColor,
    textColor: context.textColor,
    borderColor: context.borderColor,
  };
  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (next) {
      setCustom(false);
      setDraft(currentColors[target]);
    }
    onOpenChange(next);
  };
  const apply = (color: string) => {
    onAction(colorAction(target, scope), color);
  };
  return (
    <DialogTrigger isOpen={open} onOpenChange={changeOpen}>
      <Button
        size="sm"
        color="ghost"
        aria-label="رنگ سلول، متن و حاشیه جدول"
        className="gap-4x px-2"
      >
        <span className={styles.colorTrigger}>
          <ColorSwatch color={context.backgroundColor} />
        </span>
        <span>رنگ</span>
      </Button>
      <Popover
        placement="bottom end"
        offset={6}
        containerPadding={8}
        className={styles.colorPopover}
        dir="rtl"
      >
        <Dialog
          aria-label="رنگ سلول، متن و حاشیه جدول"
          className="gap-8x flex flex-col outline-none"
        >
          <div className="gap-4x flex">
            {(
              [
                ["background", "پس‌زمینه"],
                ["textColor", "متن"],
                ["borderColor", "حاشیه"],
              ] as const
            ).map(([id, label]) => (
              <Button
                key={id}
                size="sm"
                color={target === id ? "primary" : "ghost"}
                aria-pressed={target === id}
                className="min-w-0 flex-1 px-2 text-xs"
                onPress={() => {
                  setTarget(id);
                  setDraft(currentColors[id]);
                }}
              >
                {label}
              </Button>
            ))}
          </div>
          {target !== "borderColor" ? (
            <div className="gap-4x flex" role="group" aria-label="محدوده اعمال">
              {SCOPES.map(({ id, label }) => (
                <Button
                  key={id}
                  size="sm"
                  color={scope === id ? "primary" : "ghost"}
                  aria-pressed={scope === id}
                  className="min-w-0 flex-1 px-2 text-xs"
                  onPress={() => setScope(id)}
                >
                  {label}
                </Button>
              ))}
            </div>
          ) : null}
          <div className={styles.swatches} aria-label="رنگ‌های آماده">
            {COLORS.map(([color, label]) => (
              <Button
                key={color}
                size="sm"
                color="ghost"
                aria-label={label}
                className="h-9! w-9! p-0!"
                onPress={() => apply(color)}
              >
                <ColorSwatch color={color} />
              </Button>
            ))}
          </div>
          <div className="gap-4x flex">
            <Button
              size="sm"
              color="ghost"
              className="flex-1"
              onPress={() => apply("")}
            >
              {target === "borderColor" ? "رنگ پیش‌فرض" : "بدون رنگ"}
            </Button>
            <Button
              size="sm"
              color="ghost"
              className="flex-1"
              aria-expanded={custom}
              onPress={() => setCustom(!custom)}
            >
              رنگ دلخواه
            </Button>
          </div>
          {custom && (
            <ColorPicker
              value={draft}
              onChange={(color) => setDraft(color.toString("hexa"))}
            >
              <div className="gap-8x flex flex-col">
                <ColorArea
                  colorSpace="hsb"
                  xChannel="saturation"
                  yChannel="brightness"
                  aria-label="انتخاب رنگ"
                  className="aspect-auto! h-28! w-full! max-w-none!"
                />
                <ColorSlider
                  colorSpace="hsb"
                  channel="hue"
                  aria-label="طیف رنگ"
                  className="w-full!"
                />
                <ColorField aria-label="کد رنگ" className="w-full" />
                <Button size="sm" onPress={() => apply(draft)}>
                  اعمال رنگ
                </Button>
              </div>
            </ColorPicker>
          )}
          <div className="border-border-subtle pt-8x border-t">
            <Button
              size="sm"
              color="error"
              variant="outlined"
              className="w-full"
              iconLeft={<IconTrashBin width={16} height={16} />}
              onPress={() => {
                changeOpen(false);
                onDelete();
              }}
            >
              حذف جدول
            </Button>
          </div>
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}
