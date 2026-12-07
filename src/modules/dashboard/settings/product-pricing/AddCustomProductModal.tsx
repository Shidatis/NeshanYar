"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { validators } from "st/constants/validators";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import type { CatalogKind } from "./catalog.types";
import { GetApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";

const CATEGORY_OPTIONS: { id: CatalogKind; label: string }[] = [
  { id: "supplies", label: "ملزومات" },
  { id: "services", label: "خدمات" },
];

type AddCustomProductValues = {
  name: string;
  category: CatalogKind | null;
  feeToman: string;
};

const DEFAULT_VALUES: AddCustomProductValues = {
  name: "",
  category: "supplies",
  feeToman: "",
};

const AddCustomProductModal = ({ ref }: { ref: ModalRefType }) => {
  const methods = useForm<AddCustomProductValues>({
    defaultValues: DEFAULT_VALUES,
  });

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => methods.reset(DEFAULT_VALUES),
  });

  const { mutate: addCustomProduct, isPending } = useApiMutation({
    url: "/supplies", // فقط fallback
    method: "POST",
    invalidateQueries: [GetApi.supplies.key, GetApi.services.key],
    onSuccess: () => setIsOpen(false),
  });

  const handleSubmit = (values: AddCustomProductValues) => {
    if (!values.category || values.category === "categories") return;

    const url =
      values.category === "services"
        ? GetApi.services.url // "/services"
        : GetApi.supplies.url; // "/supplies"

    addCustomProduct(
      {
        name: values.name,
        feeToman: Number(values.feeToman || 0),
      },
      url,
    );
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="add-custom-product"
      desktopModalClassName="w-full max-w-[600px]"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="افزودن محصول دلخواه"
          description="اگر محصول مورد نظر در لیست نبود، مشخصات آن را از این بخش وارد کنید"
          onOpenChange={setIsOpen}
        />

        <div className="gap-16x flex flex-col">
          <RField
            name="name"
            label="عنوان"
            Component={TextInput}
            placeholder="مثال: کامپوزیت تابلویی سفید"
            validate={validators.required}
          />
          <RField
            name="category"
            label="دسته‌بندی"
            Component={ComboboxById}
            items={CATEGORY_OPTIONS}
            placeholder="انتخاب دسته‌بندی"
            hasClear={false}
            validate={validators.required}
            portal
          />
          <RField
            name="feeToman"
            label="قیمت محصول (تومان)"
            Component={TextInput}
            number
            hasSeparator
            placeholder="قیمت محصول را به تومان وارد کنید"
            validate={validators.required}
            Left={
              <span className="body-base text-font-neutral shrink-0">
                تومان
              </span>
            }
          />
        </div>

        <ModalFooter
          onOpenChange={setIsOpen}
          submitButtonText="افزودن محصول"
          cancelButtonText="لغو و بازگشت"
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default AddCustomProductModal;
