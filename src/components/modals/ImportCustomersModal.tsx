"use client";

import {
  useDownloadCustomersImportTemplate,
  useImportCustomers,
} from "@/modules/dashboard/customers/useCustomerImport";
import { ModalRefType } from "st/hooks/ModalRef";
import ImportExcelModal from "./ImportExcelModal";

const ImportCustomersModal = ({ ref }: { ref: ModalRefType }) => (
  <ImportExcelModal
    ref={ref}
    modalName="ImportCustomersModal"
    title="بارگذاری مشتریان از اکسل (CSV)"
    infoText="می‌توانید فایل نمونه استانداردمان را دانلود کنید تا ستون‌های نام، شماره تماس و سایر اطلاعات مشتری با دقت نگاشت شوند. شماره تماس تکراری باعث خطا در کل بارگذاری می‌شود."
    useImport={useImportCustomers}
    useDownloadTemplate={useDownloadCustomersImportTemplate}
  />
);

export default ImportCustomersModal;
