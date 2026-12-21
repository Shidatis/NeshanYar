"use client";

import dynamic from "next/dynamic";
import AddFollowUpModal, {
  toCreateSalesOpActionBody,
  type AddFollowUpForm,
  type AddFollowUpPayload,
} from "@/components/modals/AddFollowUpModal/AddFollowUpModal";
import { getFollowUpType } from "@/components/modals/AddFollowUpModal/followUp.constants";
import {
  useCreateSalesOpAction,
  useDeleteSalesOpDesign,
  useSalesOpportunityDesignsByCustomer,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import type { SalesOpDesign } from "@/modules/dashboard/opportunity/opportunity.types";
import { IconAdd, IconImport, IconTrashBin } from "icons";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import Button from "st/components/Button";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import { SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserStore } from "st/store/user";
import { toJalali } from "st/utils/utils";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const UploadDesignModal = dynamic(() => import("@/modules/dashboard/customers/details/components/UploadDesignModal"), {
  ssr: false,
});
const DesignPreviewModal = dynamic(() => import("@/modules/dashboard/customers/details/components/DesignPreviewModal"), {
  ssr: false,
});

export type DesignVersion = {
  id: string;
  title: string;
  designedAt: string;
  fileName: string;
  imageSrc: string;
  opportunityId?: string;
};

const isRemoteOrBlobSrc = (src: string) =>
  /^https?:\/\//i.test(src) || src.startsWith("blob:");

const mapSalesOpDesignToDesignVersion = (
  design: SalesOpDesign,
): DesignVersion => {
  const svgUrl = design.svgUrl?.trim() || "";
  const fileName = svgUrl
    ? svgUrl.split("/").pop()?.split("?")[0] || "design.svg"
    : "design.svg";
  return {
    id: design.id,
    title: design.title || "طرح",
    designedAt: design.designDate || design.createdAt || "",
    fileName,
    imageSrc: svgUrl,
    opportunityId: design.salesOpportunityId,
  };
};

const DesignVersionCard = ({
  item,
  canManage,
  canManageDesign,
  canWriteCrm,
  canWriteDesign,
  onOpenPreview,
  onAddFollowUp,
  onDelete,
}: {
  item: DesignVersion;
  canManage: boolean;
  canManageDesign: boolean;
  canWriteCrm: boolean;
  canWriteDesign: boolean;
  onOpenPreview: (item: DesignVersion) => void;
  onAddFollowUp: (item: DesignVersion) => void;
  onDelete: (item: DesignVersion) => void;
}) => (
  <article className="border-border-subtle bg-surface-defaultWhite gap-12x p-16x rounded-16r flex min-w-0 flex-col border">
    <div className="rounded-12r relative h-[200px] w-full overflow-hidden">
      {!item.imageSrc ? (
        <div className="bg-surface-neutral absolute inset-0" aria-hidden />
      ) : isRemoteOrBlobSrc(item.imageSrc) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          loading="lazy"
          decoding="async"
          src={item.imageSrc}
          alt={item.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <Image
          src={item.imageSrc}
          alt={item.title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 360px"
        />
      )}
    </div>

    <div className="border-border-subtle pb-12x border-b border-dashed">
      <h6 className="body-base text-font-default truncate" title={item.title}>
        {item.title}
      </h6>
    </div>

    <div className="body-base gap-12x flex w-full min-w-0 flex-col">
      <div className="gap-8x flex w-full items-center justify-between">
        <p className="text-font-neutral shrink-0">تاریخ طراحی</p>
        <p className="text-font-default whitespace-nowrap">
          {item.designedAt ? toJalali(item.designedAt) : "—"}
        </p>
      </div>
      <div className="gap-8x flex w-full min-w-0 items-center justify-between">
        <p className="text-font-neutral shrink-0">نام فایل</p>
        <p
          className="text-font-default min-w-0 truncate text-end"
          dir="ltr"
          title={item.fileName}
        >
          {item.fileName}
        </p>
      </div>
    </div>

    <div className="gap-8x flex w-full items-center">
      <Button
        color="ghost"
        className="flex-1"
        isDisabled={!item.imageSrc}
        onPress={() => onOpenPreview(item)}
      >
        مشاهده طرح
      </Button>
      <Button
        variant="outlined"
        color="error"
        iconOnly
        icon={<IconTrashBin />}
        aria-label="حذف طرح"
        planLocked={!canWriteDesign}
        planFeature="design"
        isDisabled={canWriteDesign && !canManageDesign}
        onPress={() => onDelete(item)}
      />
    </div>

    <Button
      variant="outlined"
      color="primary"
      className="w-full"
      planLocked={!canWriteCrm}
      planFeature="crm"
      isDisabled={canWriteCrm && !canManage}
      onPress={() => onAddFollowUp(item)}
    >
      افزودن اقدام
    </Button>
  </article>
);

type DesignVersionsProps = {
  designs?: DesignVersion[];
  opportunityId?: string;
  customerId?: string;
};

const DesignVersions = ({
  designs: designsProp,
  opportunityId,
  customerId,
}: DesignVersionsProps = {}) => {
  const router = useRouter();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const canWriteDesign = canOperate("design");
  const {
    designs: designsByCustomer = [],
    isLoading: isLoadingCustomerDesigns,
  } = useSalesOpportunityDesignsByCustomer(customerId);

  const mappedCustomerDesigns = useMemo(
    () => designsByCustomer.map(mapSalesOpDesignToDesignVersion),
    [designsByCustomer],
  );

  const designs = customerId ? mappedCustomerDesigns : (designsProp ?? []);

  const followUpRef = useModalRef();
  const deleteRef = useRef<ConfirmationModalRef>(null);

  const uploadRef = useModalRef();
  const [previewDesign, setPreviewDesign] = useState<DesignVersion | null>(
    null,
  );
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [followUpOpportunityId, setFollowUpOpportunityId] = useState(
    opportunityId ?? "",
  );
  const [pendingDelete, setPendingDelete] = useState<DesignVersion | null>(
    null,
  );

  const getOpportunityId = (item: DesignVersion) =>
    item.opportunityId ?? opportunityId;

  const { mutate: createAction, isPending: isCreatingAction } =
    useCreateSalesOpAction(followUpOpportunityId, {
      onSuccess: () => followUpRef.current?.close(),
    });

  const { mutate: deleteDesign, isPending: isDeleting } =
    useDeleteSalesOpDesign({
      onSuccess: () => {
        setPendingDelete(null);
        deleteRef.current?.close();
      },
    });

  const openPreview = (item: DesignVersion) => {
    setPreviewDesign(item);
    setIsPreviewOpen(true);
  };

  const openAddFollowUp = (item: DesignVersion) => {
    const targetOpportunityId = getOpportunityId(item);
    if (!targetOpportunityId) return;
    setFollowUpOpportunityId(targetOpportunityId);
    const payload: AddFollowUpPayload = {
      values: {
        followUpType: getFollowUpType("designs") ?? null,
        related: { id: item.id, label: item.title },
      },
    };
    followUpRef.current?.open(payload);
  };

  const handleAddFollowUp = (values: AddFollowUpForm) => {
    const body = toCreateSalesOpActionBody(
      values,
      useUserStore.getState().user?.id,
    );
    if (body) createAction(body);
  };

  const askDelete = (item: DesignVersion) => {
    setPendingDelete(item);
    deleteRef.current?.open();
  };

  const confirmDelete = () => {
    const targetOpportunityId = pendingDelete && getOpportunityId(pendingDelete);
    if (!pendingDelete || !targetOpportunityId) return;
    deleteDesign(
      undefined,
      SendApi.editDesignSalesOp(targetOpportunityId, pendingDelete.id),
    );
  };

  // برای حالت مشتری: نمایش loading state
  if (customerId && isLoadingCustomerDesigns) {
    return (
      <div className="border-border-subtle rounded-12r gap-8x p-32x flex flex-col items-center justify-center border text-center">
        <h6 className="heading-b6 text-font-default">در حال بارگذاری...</h6>
        <p className="body-base text-font-neutral">
          در حال دریافت طراحی‌های فرصت‌های فروش
        </p>
      </div>
    );
  }

  return (
    <div className="gap-16x flex min-w-0 flex-col">
      {!customerId && designs.length > 0 && (
        <div className="flex w-full items-center justify-end">
          <Button
            color="secondary"
            iconLeft={<IconImport />}
            onPress={() => uploadRef.current?.open()}
            planLocked={!canWriteDesign} planFeature="design"
          >
            بارگذاری فایل svg
          </Button>
        </div>
      )}

      {designs.length === 0 ? (
        <div className="flex justify-center">
          <div className="bg-surface-default rounded-16r p-24x gap-24x flex flex-col items-center text-center">
            <div className="gap-8x flex flex-col items-center">
              <h6 className="heading-b6 text-font-default">
                هنوز نسخه‌ای از طراحی ثبت نشده است
              </h6>
              <p className="body-base text-font-neutral">
                {customerId
                  ? "برای این مشتری هیچ طراحی‌ای ثبت نشده است"
                  : "نسخه‌های مختلف طراحی را ثبت کنید تا بتوانید تغییرات را بررسی کنید، دلایل اصلاحات را ببینید و مسیر نهایی شدن طرح را دنبال کنید."}
              </p>
            </div>
            {!customerId && (
              <div className="gap-8x flex flex-col-reverse sm:flex-row">
                <Button
                  iconLeft={<IconAdd className="shrink-0" />}
                  onPress={() => {
                    if (!opportunityId) return;
                    router.push(
                      `${AllTab.design.link}?${new URLSearchParams({
                        source: "opportunity",
                        id: opportunityId,
                      })}`,
                    );
                  }}
                >
                  طراحی جدید
                </Button>
                <Button
                  color="secondary"
                  iconLeft={<IconImport className="shrink-0" />}
                  onPress={() => uploadRef.current?.open()}
                  planLocked={!canWriteDesign} planFeature="design"
                >
                  بارگذاری فایل svg
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="gap-16x grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {designs.map((item) => (
            <DesignVersionCard
              key={item.id}
              item={item}
              canManage={Boolean(getOpportunityId(item)) && canWriteCrm}
              canManageDesign={Boolean(getOpportunityId(item)) && canWriteDesign}
              canWriteCrm={canWriteCrm}
              canWriteDesign={canWriteDesign}
              onOpenPreview={openPreview}
              onAddFollowUp={openAddFollowUp}
              onDelete={askDelete}
            />
          ))}
        </div>
      )}

      {!customerId && (
        <UploadDesignModal ref={uploadRef} opportunityId={opportunityId} />
      )}

      <DesignPreviewModal
        isOpen={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        title={previewDesign?.title ?? ""}
        imageSrc={previewDesign?.imageSrc ?? ""}
        fileName={previewDesign?.fileName ?? "design.svg"}
      />

      <AddFollowUpModal
        ref={followUpRef}
        opportunityId={followUpOpportunityId}
        isPending={isCreatingAction}
        onSubmit={handleAddFollowUp}
      />

      <ConfirmationModal
        ref={deleteRef}
        title={`شما در حال حذف طرح ( ${pendingDelete?.title ?? ""} ) هستید.`}
        description="در صورت تایید، این نسخه طراحی به طور کامل حذف شده و قابل بازگشت نیست."
        confirmButtonText="تایید حذف"
        isSubmiting={isDeleting}
        handleSubmit={confirmDelete}
      />
    </div>
  );
};

export default DesignVersions;
