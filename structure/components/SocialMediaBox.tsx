"use client";

// import { IconAltDashedArrowDown } from "icons";
import { useState } from "react";
// import { useFormContext } from "react-hook-form";
import Button from "st/components/Button";
// import FileInput from "st/components/Form/FileUpload/FileInput";
// import ImageDisplay from "st/components/Form/FileUpload/ImageDisplay";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { validators } from "st/constants/validators";
import { cn } from "st/utils/utils";

type SocialMediaBoxProps = {
  index: number;
  onRemove: () => void;
};

const SocialMediaBox = ({ index, onRemove }: SocialMediaBoxProps) => {
  const [isCollapsed, setIsCollapsed] = useState(true);

  return (
    <div className="flex flex-col gap-16x p-16x rounded-10r bg-surface-defaultWhite border border-border-subtle hover:border-border-strong">
      <RField
        name={`socialLinks.${index}.title`}
        Component={TextInput}
        label="نام شبکه اجتماعی"
        placeholder="مثال: اینستاگرام"
        validate={validators.required}
        hasStar
        starColor="error"
      />
      <div
        className={cn(
          "grid motion slow smooth",
          isCollapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]",
        )}
      >
          <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-16x">
          <RField
          name={`socialLinks.${index}.url`}
          Component={TextInput}
          label="آدرس / لینک"
          placeholder="https://instagram.com/vang"
          validate={validators.required}
          hasStar
          starColor="error"
        />
        <Button
          variant="outlined"
          color="warning"
          shape="default"
          type="button"
          className="w-full"
          onPress={onRemove}
        >
          حذف
        </Button>
        </div>
          </div>
      </div>
        <Button
          variant="outlined"
          color="primary"
          shape="default"
          type="button"
          // iconLeft={
          //   <IconAltDashedArrowDown
          //     width={24}
          //     height={24}
          //     className={cn(
          //       "transition-transform duration-200",
          //       isCollapsed ? "" : "rotate-180",
          //     )}
          //   />
          // }
          className="w-full"
          onPress={() => setIsCollapsed((prev) => !prev)}
        >
          {isCollapsed ? "مشاهده جزئیات" : "بستن"}
        </Button>
      </div>
  );
};

export default SocialMediaBox;
