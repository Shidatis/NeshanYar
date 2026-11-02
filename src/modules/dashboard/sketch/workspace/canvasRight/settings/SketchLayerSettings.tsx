"use client";
import { SketchItem } from "@/modules/dashboard/sketch/store/Sketch.types";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";
import { IconLinkRoundAngle, IconUpload } from "icons";
import TextInput from "st/components/Form/TextInput";
import FontSizeCombobox from "st/components/Form/Combobox/FontSizeCombobox";
import FontFamilyCombobox from "st/components/Form/Combobox/components/FontFamilyCombobox";
import Button from "st/components/Button";
import { getSketchElementMeta } from "@/modules/dashboard/sketch/utils/SketchElementMeta";
import FormAccordion from "st/components/Accordion/FormAccordion";

type Props = {
  item?: SketchItem;
};

const SketchLayerSettings = ({ item }: Props) => {
  const updateItem = useSketchStore((state) => state.updateItem);
  const setTextPreview = useSketchStore((state) => state.setTextPreview);
  const updateLayerName = (name: string) => {
    updateItem(item.id, (current) => ({
      ...current,
      name,
    }));
  };
  const updateText = (text: string) => {
    if (!item) return;
    updateItem(item.id, (current) => ({
      ...current,
      text,
    }));
  };
  const updateTextFontFamily = (fontFamily: string | undefined) => {
    if (!item || item.type !== "text") return;

    updateItem(item.id, (current) =>
      current.type === "text" ? { ...current, fontFamily } : current,
    );
  };

  const updateTextFontSize = (fontSize: number | undefined) => {
    if (!item || item.type !== "text") return;

    updateItem(item.id, (current) =>
      current.type === "text" ? { ...current, fontSize } : current,
    );
  };
  const { label, icon } = getSketchElementMeta(item.type, "settings");

  return (
    <div className="border-border-subtle border-y">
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
          <TextInput
            label="نام لایه"
            placeholder="نام لایه را وارد کنید"
            value={item.name ?? ""}
            onChange={(value) => updateLayerName(value ?? "")}
            className="col-span-2"
          />
          {item.type === "text" && (
            <div className="gap-16x col-span-2 grid  grid-cols-2">
              <TextInput
                label="متن"
                placeholder="متن را وارد کنید"
                value={item?.text ?? ""}
                onChange={(value) => updateText(value ?? "")}
                className="col-span-2"
              />
              <FontFamilyCombobox
                label="فونت"
                placeholder="انتخاب فونت"
                value={item.fontFamily ?? null}
                onChange={(fontFamily) => {
                  updateTextFontFamily(fontFamily ?? undefined);
                  setTextPreview(null);
                }}
                onPreview={(fontFamily) => {
                  setTextPreview(
                    fontFamily !== null
                      ? { itemId: item.id, fontFamily }
                      : null,
                  );
                }}
              />
              <FontSizeCombobox
                value={item.fontSize ?? null}
                onPreview={(fontSize) => {
                  setTextPreview(
                    fontSize !== null ? { itemId: item.id, fontSize } : null,
                  );
                }}
                onChange={(fontSize) => {
                  updateTextFontSize(fontSize ?? undefined);
                  setTextPreview(null);
                }}
              />
              <Button
                variant="outlined"
                size="lg"
                iconLeft={<IconUpload />}
                className="col-span-2"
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
