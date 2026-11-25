"use client";

import { IconArrowLeft, IconDownload, IconRulerCrossPen } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";

const SketchHeader = ({
  canClearPage,
  onClearPage,
  onExport,
}: {
  canClearPage: boolean;
  onClearPage: () => void;
  onExport: () => void;
}) => {
  const router = useRouter();
  return (
    <div className="py-12x px-16x gap-24x bg-surface-subtle flex items-center  justify-between">
      <div className="gap-8x text-font-brand flex shrink-0 flex-row items-center">
        <IconRulerCrossPen width={24} height={24} color="" />
        <h6 className="heading-5">استودیو طراحی تابلویار</h6>
      </div>
      <div className="gap-8x flex w-full flex-row items-center">
        <p className="bg-surface-defaultWhite p-8x rounded-8r border-border-subtle body-base text-font-neutral border">
          طرح تابلو — شیداتیس
        </p>
        <div className="bg-success-500 h-[10px] w-[10px] rounded-full"></div>
        <p className="body-base text-font-success">ذخیره شد</p>
      </div>
      <div className="gap-8x flex flex-row items-center">
        <Button
          size="lg"
          color="error"
          className="shrink-0"
          isDisabled={!canClearPage}
          onPress={onClearPage}
        >
          پاکسازی صفحه
        </Button>
        <Button
          size="lg"
          iconRight={
            <IconDownload width={24} height={24} className="shrink-0" />
          }
          className="shrink-0"
          isDisabled={!onExport}
          onPress={onExport}
        >
          خروجی نهایی
        </Button>
        <Button
          color="ghost"
          size="lg"
          className="px-16x"
          iconLeft={<IconArrowLeft className="shrink-0" />}
          onClick={() => router.push("/dashboard")}
        >
          داشبورد تابلویار
        </Button>
      </div>
    </div>
  );
};

export default SketchHeader;
