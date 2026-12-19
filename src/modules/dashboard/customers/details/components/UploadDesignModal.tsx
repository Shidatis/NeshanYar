"use client";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";

import { IconClose } from "icons";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import FileInput from "st/components/Form/FileUpload/FileInput";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { validators } from "st/constants/validators";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import {
  useDesignSalesOp,
  type DesignSalesOpBody,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

type UploadDesignForm = {
  title: string;
  designDate?: string;
  svgUrl?: string | null;
};

type Props = {
  ref: ModalRefType;
  opportunityId?: string;
  /** When there is no opportunityId, keep local list in sync after upload. */
  onLocalAdd?: (payload: DesignSalesOpBody & { fileName: string }) => void;
};

const todayGregorian = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const fileNameFromUrl = (url: string) =>
  url.split("/").pop()?.split("?")[0] || "design.svg";

const UploadDesignModal = ({
  ref,
  opportunityId,
  onLocalAdd,
}: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteDesign = canOperate("design");
  const getDefaults = (): UploadDesignForm => ({
    title: "",
    designDate: todayGregorian(),
    svgUrl: null,
  });

  const methods = useForm<UploadDesignForm>({
    defaultValues: getDefaults(),
  });

  const svgUrl = useWatch({ control: methods.control, name: "svgUrl" });

  // Fresh form on every open, so a cancelled upload never leaks into the next one.
  const { isOpen, close } = useModalController({
    ref,
    onOpen: () => methods.reset(getDefaults()),
  });

  const setIsOpen = (open: boolean) => {
    if (!open) close();
  };

  const { mutate, isPending } = useDesignSalesOp(opportunityId, {
    onSuccess: () => {
      methods.reset(getDefaults());
      close();
    },
  });

  const handleSubmit = (values: UploadDesignForm) => {
    const title = values.title?.trim();
    const designDate = values.designDate?.trim();
    const url = typeof values.svgUrl === "string" ? values.svgUrl.trim() : "";
    if (!title || !designDate || !url) return;

    const body: DesignSalesOpBody = {
      title,
      designDate,
      svgUrl: url,
    };

    if (opportunityId) {
      mutate(body);
      return;
    }

    onLocalAdd?.({
      ...body,
      fileName: fileNameFromUrl(url),
    });
    methods.reset(getDefaults());
    close();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-[520px] max-w-[92vw]"
      modalName="upload-design"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <div className="gap-16x flex items-start justify-between">
          <div className="gap-2x flex min-w-0 flex-1 flex-col">
            <h6 className="heading-b6 text-font-default">
              بارگذاری نسخه طراحی
            </h6>
            <p className="body-base text-font-neutral">
              نام طرح، تاریخ ثبت و فایل SVG را وارد کنید.
            </p>
          </div>
          <Button
            color="ghost"
            shape="rounded"
            iconOnly
            icon={<IconClose />}
            aria-label="close"
            onPress={close}
            className="hidden sm:inline-flex"
          />
        </div>

        <div className="gap-16x flex flex-col">
          <RField
            name="title"
            label="نام طرح"
            Component={TextInput}
            placeholder="مثلا: طرح تابلو سردر"
            validate={validators.required}
          />
          <RField
            name="designDate"
            label="تاریخ ثبت"
            Component={CustomDatePicker}
            placeholder="تاریخ را انتخاب کنید"
            validate={validators.required}
            hasClear
          />
          <RField
            name="svgUrl"
            label="فایل"
            Component={FileInput}
            buttonText="بارگذاری فایل"
            placeholder="فایل SVG را انتخاب کنید"
            restType="product"
            slug="/upload/file"
            acceptedFileTypes={["image/svg+xml"]}
            showAcceptedLabel
            showImage={false}
            validate={validators.required}
          />
          {typeof svgUrl === "string" && svgUrl ? (
            <p className="body-base text-font-neutral truncate" title={svgUrl}>
              {fileNameFromUrl(svgUrl)}
            </p>
          ) : null}
        </div>

        <div className="border-border-subtle gap-16x pt-12x grid grid-cols-1 border-t border-dashed sm:grid-cols-2">
          <Button
            type="submit"
            className="w-full sm:order-2"
            isPending={isPending}
            planLocked={!canWriteDesign} planFeature="design" isDisabled={canWriteDesign && ((!opportunityId && !onLocalAdd))}
          >
            ثبت طرح
          </Button>
          <Button color="ghost" className="w-full" onPress={close}>
            لغو و بازگشت
          </Button>
        </div>
      </RForm>
    </ResponsiveModal>
  );
};

export default UploadDesignModal;
