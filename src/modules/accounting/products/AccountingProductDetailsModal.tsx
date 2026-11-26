"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import type { ReactNode } from "react";
import Badge from "st/components/Badge";
import { ResponsiveModal } from "st/components/Modal";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import {
  PRODUCT_STATUS_META,
  PRODUCT_TYPE_META,
  type AccountingProduct,
} from "./products.types";

type Props = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  product?: AccountingProduct | null;
};

const DetailItem = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className="gap-4x flex min-w-0 flex-col">
    <span className="body-base text-font-default">{label}</span>
    <div className="body-base text-font-brand min-w-0">{children}</div>
  </div>
);

export default function AccountingProductDetailsModal({
  isOpen,
  onOpenChange,
  product = null,
}: Props) {
  const typeMeta = product ? PRODUCT_TYPE_META[product.type] : null;
  const statusMeta = product ? PRODUCT_STATUS_META[product.status] : null;

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      modalClassName="w-[500px]"
      modalName="accounting-product-details"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title="جزئیات بیشتر"
          description={`نام کالا یا خدمت: ${product?.name || "—"}`}
          onOpenChange={onOpenChange}
        />

        {product ? (
          <div className="gap-16x grid grid-cols-1 sm:grid-cols-3">
            <DetailItem label="کد">
              <span>{product.code || "—"}</span>
            </DetailItem>
            <DetailItem label="نوع">
              {typeMeta ? (
                <Badge variant="outlined" size="sm" color={typeMeta.color}>
                  {typeMeta.label}
                </Badge>
              ) : (
                "—"
              )}
            </DetailItem>
            <DetailItem label="واحد">{product.unit || "—"}</DetailItem>

            <DetailItem label="قیمت فروش پیش‌فرض">
              {product.defaultSalePrice == null
                ? "—"
                : `${formatNumber(product.defaultSalePrice, "en")} تومان`}
            </DetailItem>
            <DetailItem label="تاریخ ثبت">
              {product.createdAt ? toJalali(product.createdAt) : "—"}
            </DetailItem>
            <DetailItem label="تاریخ ویرایش">
              {product.updatedAt ? toJalali(product.updatedAt) : "—"}
            </DetailItem>

            <DetailItem label="وضعیت">
              {statusMeta ? (
                <Badge variant="filled" size="sm" color={statusMeta.color}>
                  {statusMeta.label}
                </Badge>
              ) : (
                "—"
              )}
            </DetailItem>
            <DetailItem label="آخرین تغییر توسط">
              {product.lastChangedBy || "—"}
            </DetailItem>
          </div>
        ) : null}
      </div>
    </ResponsiveModal>
  );
}
