"use client";

import { useState } from "react";
import Button from "st/components/Button";
import FileInput from "st/components/Form/FileUpload/FileInput";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import ModalHeader from "./ModalHeader";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const ACCEPTED_FILE_TYPES = [
  "text/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

const fileNameFromUrl = (url: string) =>
  decodeURIComponent(url.split("?")[0].split("/").pop() ?? url);

type ImportExcelModalProps = {
  ref: ModalRefType;
  modalName: string;
  title: string;
  infoText: string;
  useImport: (opts: { onSuccess?: () => void }) => {
    mutate: (body: { fileUrl: string }) => void;
    isPending: boolean;
  };
  useDownloadTemplate: () => {
    download: () => void | Promise<void>;
    isDownloading: boolean;
  };
};

const ImportExcelModal = ({
  ref,
  modalName,
  title,
  infoText,
  useImport,
  useDownloadTemplate,
}: ImportExcelModalProps) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => setFileUrl(null),
  });

  const { mutate: importFile, isPending } = useImport({
    onSuccess: () => setIsOpen(false),
  });
  const { download, isDownloading } = useDownloadTemplate();

  const handleSubmit = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    if (!fileUrl) return;
    importFile({ fileUrl });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName={modalName}
      desktopModalClassName="w-[500px]"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader title={title} onOpenChange={setIsOpen} />

        <FileInput
          label="بارگذاری فایل اکسل"
          buttonText="بارگذاری فایل"
          placeholder={
            fileUrl
              ? fileNameFromUrl(fileUrl)
              : "فایل مورد نظر خود را بارگذاری کنید."
          }
          value={fileUrl}
          onChange={(data) =>
            setFileUrl(typeof data === "string" && data ? data : null)
          }
          restType="product"
          slug="/upload/file"
          acceptedFileTypes={ACCEPTED_FILE_TYPES}
          dividerAxis="vertical"
          showImage={false}
          className="[&>div:empty]:hidden"
        />

        <p className="bg-surface-accentSubtle text-font-accent body-base rounded-8r p-12x leading-7">
          {infoText}
        </p>

        <Button
          color="secondary"
          size="lg"
          className="w-full"
          isPending={isDownloading}
          onPress={download}
        >
          دانلود فایل نمونه
        </Button>

        <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
          <Button
            color="ghost"
            size="lg"
            className="w-full"
            onPress={() => setIsOpen(false)}
          >
            لغو و بازگشت
          </Button>
          <Button
            size="lg"
            className="w-full"
            planLocked={!canWriteCrm} planFeature="crm" isDisabled={canWriteCrm && (!fileUrl)}
            isPending={isPending}
            onPress={handleSubmit}
          >
            بارگذاری کنید
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default ImportExcelModal;
