import ModalFooter from "@/components/modals/ModalFooter";
import { IconClose } from "icons";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import Toggle from "st/components/Form/Toggle";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";

const AdminBlogCategoryFormModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen, payload } = useModalController<any>({ ref });
  const isEdit = !!payload;

  const methods = useForm<any>({
    defaultValues: {
      isActive: true,
    },
  });

  const { data, isSuccess, isLoading } = useApiQuery<any>({
    url: GetApi.adminCategoryBlogDetail.url(payload),
    queryKey: GetApi.adminCategoryBlogDetail.key(payload),
    queryOptions: {
      enabled: isEdit,
    },
    onError: () => setIsOpen(false),
  });

  useEffect(() => {
    if (!isSuccess || !isOpen) return;

    const category = data?.data;
    methods.reset({
      title: category.title,
      slug: category.slug,
      description: category?.description,
      isActive: category?.isActive,
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess, isOpen]);

  const { mutate, isPending } = useApiMutation({
    url: isEdit
      ? SendApi.adminEditOrDeleteBlogCategory(payload)
      : SendApi.adminCreateBlogCategory,
    method: isEdit ? "PATCH" : "POST",
    onSuccess: () => {
      setIsOpen(false);
      setTimeout(() => methods.reset(), 300);
    },
    invalidateQueries: [GetApi.adminBlogCategories.key],
  });

  const handleSubmit = (values) => {
    const categoryDTO = {
      title: values?.title,
      slug: values?.slug,
      description: values?.description,
      isActive: values?.isActive,
    };
    mutate(categoryDTO);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalClassName="p-32x max-w-[500px]"
    >
      {isEdit && isLoading ? (
        <Spinner />
      ) : (
        <RForm
          methods={methods}
          onSubmit={handleSubmit}
          className="gap-24x flex flex-col"
        >
          <div className="gap-16x flex justify-between">
            <div className="gap-2x flex flex-col">
              <h6 className="heading-b6">
                {isEdit ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی جدید"}
              </h6>
              <p className="body-base">اطلاعات مورد نیاز را وارد کنید.</p>
            </div>
            <Button
              iconLeft={<IconClose />}
              color="ghost"
              className="hidden lg:block"
              onPress={() => setIsOpen(false)}
            />
          </div>
          <div className="gap-16x grid grid-cols-2">
            <RField
              name="title"
              label="نام دسته‌بندی"
              placeholder="مثال: مدیریت کسب‌وکار"
              Component={TextInput}
              validate={validators.required}
            />
            <RField
              name="slug"
              label="نامک (slug)"
              Component={TextInput}
              placeholder="مثال: business-management"
              validate={multiplyValidator([
                validators.required,
                validators.slug,
              ])}
              maxLength={100}
            />
            <RField
              name="description"
              label="توضیحات"
              className="col-span-2"
              placeholder="توضیحات کوتاه در مورد دسته‌بندی"
              Component={TextAreaInput}
            />
            <RField
              name="isActive"
              label="وضعیت"
              className="col-span-2"
              Component={Toggle}
            />
          </div>
          <ModalFooter
            onOpenChange={() => setIsOpen(false)}
            submitButtonText={isEdit ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی"}
            isPending={isPending}
          />
        </RForm>
      )}
    </ResponsiveModal>
  );
};

export default AdminBlogCategoryFormModal;
