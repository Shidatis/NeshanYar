"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect, useRef, useState } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { ListContainer, ListContent } from "st/components/ListContainer";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi } from "st/constants/api";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { useToast } from "st/hooks/useToast";
import { p2e } from "st/utils/parser";
import { cn, toJalali } from "st/utils/utils";
import type { SketchSession } from "../application/editor/SketchSession";
import type { AiDesign } from "./aiDesign.types";
import { readDesignSvg } from "./design";

const formatDate = (value: string) => p2e(String(toJalali(value)));

const mmToCm = (value: number) => Number((value / 10).toFixed(6));

const svgSrc = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export default function DesignHistoryModal({
  ref,
  session,
  onUsed,
}: {
  ref: ModalRefType;
  session: SketchSession;
  onUsed: () => void;
}) {
  const { isOpen, setIsOpen } = useModalController({ ref });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const active = useRef<AbortController | null>(null);
  const { showToast } = useToast();

  const cancel = () => {
    active.current?.abort();
    active.current = null;
    setPending(false);
  };

  useEffect(() => () => active.current?.abort(), []);

  const changeOpen = (open: boolean) => {
    if (!open) {
      cancel();
      setSelectedId(null);
    }
    setIsOpen(open);
  };

  const applyDesign = async (design: AiDesign) => {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    try {
      const svg = readDesignSvg(design.svg);
      const { importSvgTextIntoSession } =
        await import("../commands/import-svg/importSvgIntoSession");
      controller.signal.throwIfAborted();
      await importSvgTextIntoSession(
        session,
        svg,
        "طرح دستیار.svg",
        "replace",
        controller.signal,
        "assistant",
      );
      if (!controller.signal.aborted) onUsed();
    } catch (error) {
      if (!controller.signal.aborted)
        showToast({
          type: "error",
          content:
            error instanceof Error ? error.message : "عملیات ناموفق بود.",
          hasClose: true,
          hasCopy: true,
        });
    } finally {
      if (active.current === controller) {
        active.current = null;
        setPending(false);
      }
    }
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={changeOpen}
      modalName="تاریخچه طرح‌ها"
      desktopModalClassName="w-[960px] max-w-[92vw]"
    >
      <div className="gap-16x flex flex-col">
        <ModalHeader
          title="تاریخچه طرح‌ها"
          description="تاریخچه طراحی‌ها توسط دستیار هوش مصنوعی"
          onOpenChange={changeOpen}
        />

        {isOpen ? (
          <ListContainer
            url={GetApi.aiDesigns.url}
            queryKey={GetApi.aiDesigns.key}
            enabled={isOpen}
            defaultPageSize={10}
          >
            <ListContent<AiDesign>
              dataKey="data.items"
              totalItemsKey="data.total"
              renderEmptyState={() => (
                <p className="body-base text-font-neutral py-24x text-center">
                  تاریخچه‌ای ثبت نشده است.
                </p>
              )}
            >
              {(items) => (
                <HistoryBody
                  items={items}
                  selectedId={selectedId}
                  pending={pending}
                  onSelect={setSelectedId}
                  onUse={(design) => void applyDesign(design)}
                />
              )}
            </ListContent>
          </ListContainer>
        ) : null}

        <div className="pt-12x border-border-subtle border-t border-dashed">
          <Button
            color="ghost"
            className="w-full"
            onPress={() => changeOpen(false)}
            isDisabled={pending}
          >
            بستن
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
}

function HistoryBody({
  items,
  selectedId,
  pending,
  onSelect,
  onUse,
}: {
  items: AiDesign[];
  selectedId: string | null;
  pending: boolean;
  onSelect: (id: string) => void;
  onUse: (design: AiDesign) => void;
}) {
  const selected =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  useEffect(() => {
    if (selected && selected.id !== selectedId) onSelect(selected.id);
  }, [selected, selectedId, onSelect]);

  if (!selected) return null;

  return (
    <div className="gap-16x flex flex-col md:flex-row md:items-start">
      <div className="gap-12x grid min-w-0 flex-1 grid-cols-2">
        {items.map((item) => {
          const isSelected = item.id === selected.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`طرح ${item.businessName}، تاریخ ${formatDate(item.createdAt)}`}
              onClick={() => onSelect(item.id)}
              className={cn(
                "rounded-12r gap-8x p-8x flex flex-col border bg-transparent text-start outline-none",
                "focus-visible:shadow-focus",
                isSelected ? "border-border-brand" : "border-border-subtle",
              )}
            >
              <div className="bg-surface-subtle rounded-8r flex aspect-[2/1] items-center justify-center overflow-hidden">
                <img
                  alt=""
                  src={svgSrc(item.svg)}
                  className="max-h-full w-full object-contain"
                />
              </div>
              <p className="caption-sm text-font-neutral">
                تاریخ: {formatDate(item.createdAt)}
              </p>
            </button>
          );
        })}
      </div>

      <div className="gap-12x flex min-w-0 flex-1 flex-col">
        <div className="gap-8x flex items-center justify-between">
          <h6 className="heading-b6">پیش‌نمایش طرح</h6>
          <Badge color="accent" variant="outlined" size="sm">
            فایل ویرایشی
          </Badge>
        </div>
        <div className="bg-surface-subtle rounded-12r p-16x flex min-h-[180px] items-center justify-center overflow-hidden">
          <img
            alt={`پیش‌نمایش طرح ${selected.businessName}`}
            src={svgSrc(selected.svg)}
            className="max-h-[220px] w-full object-contain"
          />
        </div>
        <p className="body-base text-font-neutral">
          عرض {mmToCm(selected.widthMm)} × ارتفاع {mmToCm(selected.heightMm)}{" "}
          سانتی‌متر
        </p>
        <Button
          className="w-full"
          isPending={pending}
          onPress={() => onUse(selected)}
        >
          استفاده از این طرح
        </Button>
      </div>
    </div>
  );
}
