"use client";
import { useEffect, useReducer, useState } from "react";
import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { IconLinkRoundAngle, IconUpload } from "icons";
import TextInput from "st/components/Form/TextInput";
import FontSizeCombobox from "st/components/Form/Combobox/FontSizeCombobox";
import FontFamilyCombobox from "st/components/Form/Combobox/components/FontFamilyCombobox";
import Button from "st/components/Button";
import { getSketchElementMeta } from "@/modules/dashboard/sketch/utils/SketchElementMeta";
import FormAccordion from "st/components/Accordion/FormAccordion";
import { commitItemName, createNameDraftController } from "./settingsModel";

type Props = {
  session: SketchSession;
  item: SketchItem;
};

const noop = () => {};

const LayerNameField = ({ session, item }: Props) => {
  const [controller] = useState(() =>
    createNameDraftController(item.id, (id, name) =>
      commitItemName(session, id, name),
    ),
  );
  const [, rerender] = useReducer((count: number) => count + 1, 0);

  // Leaving this item (selection change / unmount) with an open draft
  // commits it to the captured id (never to another item).
  useEffect(() => () => void controller.commit(), [controller]);

  const draft = controller.getDraft();

  return (
    <TextInput
      label="نام لایه"
      placeholder="نام لایه را وارد کنید"
      value={draft ?? item.name ?? ""}
      onChange={(value) => {
        controller.change(value ?? "");
        rerender();
      }}
      onBlur={() => {
        if (controller.commit()) rerender();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          if (controller.commit()) rerender();
        } else if (event.key === "Escape") {
          event.preventDefault();
          controller.cancel();
          rerender();
        }
      }}
      className="col-span-2"
    />
  );
};

const SketchLayerSettings = ({ session, item }: Props) => {
  const { label, icon } = getSketchElementMeta(String(item.type), "settings");

  return (
    <div className="">
      <div className="py-12x px-16x gap-8x bg-surface-default flex flex-row items-center">
        <div className="bg-surface-defaultWhite rounded-8r border-border-subtle px-12x text-font-default flex h-[44px] w-fit items-center justify-center border">
          {icon}
        </div>
        <div className="flex flex-col">
          <h6 className="heading-6">ویژگی‌های {label}</h6>
          {item.type === "text" && (
            <p className="body-base text-font-neutral">{item.text}</p>
          )}
        </div>
      </div>
      <FormAccordion
        title={`ویژگی‌های ${label}`}
        defaultOpen={true}
        className="bg-surface-defaultWhite p-8x! gap-0! rounded-none border-0"
      >
        <div className="gap-16x p-16x grid grid-cols-2">
          <LayerNameField session={session} item={item} />
          {item.type === "text" && (
            // Read-only until text editing is connected to the model and
            // the Canvas renderer (renderItem does not draw text yet).
            <div className="gap-16x col-span-2 grid  grid-cols-2">
              <TextInput
                label="متن"
                placeholder="متن را وارد کنید"
                value={item.text ?? ""}
                onChange={noop}
                isDisabled
                className="col-span-2"
              />
              <FontFamilyCombobox
                label="فونت"
                placeholder="انتخاب فونت"
                value={item.fontFamily ?? null}
                onChange={noop}
                isDisabled
              />
              <FontSizeCombobox
                value={item.fontSize ?? null}
                onChange={noop}
                isDisabled
              />
              <p className="caption-sm text-font-neutral col-span-2">
                {`حالت: ${item.mode === "paragraph" ? "پاراگراف" : "هنری"} · فاصله حروف: ${item.letterSpacing}`}
              </p>
              <p className="caption-sm text-font-neutral col-span-2">
                ویرایش متن پس از اتصال نمایش متن در بوم فعال می‌شود.
              </p>
              <Button
                variant="outlined"
                size="lg"
                iconLeft={<IconUpload />}
                className="col-span-2"
                isDisabled
              >
                بارگذاری فونت دلخواه
              </Button>
              <div className="gap-8x col-span-2 flex flex-col">
                <Button
                  size="lg"
                  iconLeft={
                    <IconLinkRoundAngle
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                    />
                  }
                  isDisabled
                >
                  تبدیل به منحنی
                </Button>
                <p className="caption-sm text-font-neutral">
                  بعد از تبدیل، فونت و ویرایش متن در دسترس نیست.
                </p>
              </div>
            </div>
          )}
        </div>
      </FormAccordion>
    </div>
  );
};

export default SketchLayerSettings;
