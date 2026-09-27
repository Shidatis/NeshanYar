"use client";

import { IconBusinessDeal1 } from "icons";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";

const AddCustomerTutorialModal = ({
  ref,
  onAddCustomer,
}: {
  ref: ModalRefType;
  onAddCustomer?: VoidFunction;
}) => {
  const { isOpen, setIsOpen } = useModalController({
    ref,
  });
  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="AddCustomerTutorialModal"
      desktopModalClassName="w-[550px]"
    >
      <div className="gap-16x flex flex-col">
        <h6 className="heading-b6">آموزش فرآیند افزودن مشتری</h6>
        <p className="body-base text-font-neutral">
          با زدن روی دکمه افزودن اولین مشتری وارد صفحه افزودن شده و اولین مشتری
          خود را وارد کنید.
        </p>
      </div>
      <div className="gap-24x flex flex-col items-center">
        <IconBusinessDeal1 width={300} height={225} />
        <div className="gap-8x flex flex-col">
          <h6 className="heading-b6">
            برای مدیریت کارهای روزت، برنامه‌ریزی پروژه‌ها و فرصت‌های فروش اولین
            پرونده مشتری رو بساز.
          </h6>
          <p className="body-base">
            می‌تونی این بخش رو به کامپیوتر، لپ‌تاپ یا موبایلت اضافه کنی تا در
            صورت نیاز به دسترسی سریع به راحتی و فقط با یک کلیک به اطلاعات
            مشتری‌ها دسترسی پیدا کنی یا مشتری جدید اضافه کنی.
          </p>
        </div>
      </div>
      <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
        <Button
          color="ghost"
          className="w-full"
          onPress={() => setIsOpen(false)}
        >
          لغو فرایند
        </Button>
        <Button className="w-full" onPress={onAddCustomer}>افزودن اولین مشتری</Button>
      </div>
    </ResponsiveModal>
  );
};

export default AddCustomerTutorialModal;
