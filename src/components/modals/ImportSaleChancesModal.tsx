"use client";

import {
  useDownloadSalesOpImportTemplate,
  useImportSalesOp,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { ModalRefType } from "st/hooks/ModalRef";
import ImportExcelModal from "./ImportExcelModal";

const ImportSaleChancesModal = ({ ref }: { ref: ModalRefType }) => (
  <ImportExcelModal
    ref={ref}
    modalName="ImportSaleChancesModal"
    title="بارگذاری فرصت‌های فروش از اکسل (CSV)"
    infoText="می‌توانید فایل نمونه استانداردمان را دانلود کنید تا ستون‌های عنوان قیمت و نام شرکت با دقت نگاشت شوند."
    useImport={useImportSalesOp}
    useDownloadTemplate={useDownloadSalesOpImportTemplate}
  />
);

export default ImportSaleChancesModal;
