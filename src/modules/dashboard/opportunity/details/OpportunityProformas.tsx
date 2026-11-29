"use client";

import { IconAdd } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { ListContainer } from "st/components/ListContainer";
import { ListContent } from "st/components/ListContainer/ListContent";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiMutation } from "st/hooks/useApi";
import ReceiptChooseBox from "@/components/ReceiptChooseBox";
import AddFollowUpModal, {
  toCreateSalesOpActionBody,
  type AddFollowUpForm,
} from "@/components/modals/AddFollowUpModal/AddFollowUpModal";
import { getFollowUpType } from "@/components/modals/AddFollowUpModal/followUp.constants";
import { useCreateSalesOpAction } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserStore } from "st/store/user";
import type { ProformaListItem } from "@/modules/dashboard/performaInvoices/proforma.types";
import type { SalesOpDetail } from "../opportunity.types";

type ProformaOpportunity = Pick<
  SalesOpDetail,
  "id" | "title" | "customerId" | "customerName"
>;

type Props = {
  opportunity: ProformaOpportunity;
};

export const newProformaHref = (opportunity: ProformaOpportunity) => {
  const params = new URLSearchParams({
    opportunityId: opportunity.id,
    opportunityTitle: opportunity.title,
  });
  if (opportunity.customerId) {
    params.set("customerId", opportunity.customerId);
    params.set("customerName", opportunity.customerName ?? "");
  }
  return `${AllTab.performaInvoicesForm.link}?${params}`;
};

const OpportunityProformas = ({ opportunity }: Props) => {
  const router = useRouter();

  const followUpRef = useModalRef();
  const { mutate: createAction, isPending: isCreatingAction } =
    useCreateSalesOpAction(opportunity.id, {
      onSuccess: () => followUpRef.current?.close(),
    });

  const openFollowUp = (item: ProformaListItem) =>
    followUpRef.current?.open({
      values: {
        followUpType: getFollowUpType("proformas") ?? null,
        related: { id: item.id, label: item.codeLabel },
      },
    });

  const handleFollowUpSubmit = (values: AddFollowUpForm) => {
    const body = toCreateSalesOpActionBody(
      values,
      useUserStore.getState().user?.id,
    );
    if (body) createAction(body);
  };

  const {
    mutate: sendProforma,
    isPending: isSending,
    variables: sendingVars,
  } = useApiMutation({
    url: SendApi.sendProforma(""),
    invalidateQueries: [GetApi.proformas.key],
    successMessage: "پیش‌فاکتور برای مشتری ارسال شد",
  });

  const { mutate: DeletePerforma, isPending: isDeleting } = useApiMutation({
    url: SendApi.editProforma(""),
    hasSuccessToast: false,
    method: "DELETE",
    invalidateQueries: [GetApi.proformas.key],
  });

  return (
    <ListContainer
      url={GetApi.proformas.url}
      queryKey={[...GetApi.proformas.key, "opportunity", opportunity.id]}
      params={{ salesOpportunityId: opportunity.id }}
    >
      <div className="gap-16x flex flex-col">
        <ListContent<ProformaListItem>
          dataKey="data.items"
          renderEmptyState={() => (
            <div className="flex justify-center">
              <div className="bg-surface-default rounded-16r p-24x gap-24x flex flex-col items-center text-center">
                <div className="gap-8x flex flex-col items-center">
                  <h6 className="heading-b6 text-font-default">
                    هنوز پیش‌فاکتوری ثبت نشده است
                  </h6>
                  <p className="body-base text-font-neutral">
                    پیش‌فاکتورهای مرتبط با این فرصت فروش پس از ثبت، در این بخش
                    نمایش داده می‌شوند.
                  </p>
                </div>
                <Button
                  iconLeft={<IconAdd className="shrink-0" />}
                  onPress={() => router.push(newProformaHref(opportunity))}
                >
                  افزودن پیش‌فاکتور جدید
                </Button>
              </div>
            </div>
          )}
        >
          {(items) => (
            <div className="gap-16x grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3">
              {items.map((item) => (
                <ReceiptChooseBox
                  key={item.id}
                  title={item.code}
                  amount={item.finalToman}
                  createdAt={item.createdAt}
                  validUntil={item.validUntil}
                  onView={() =>
                    router.push(AllTab.performaInvoiceDetail.link(item.id))
                  }
                  onFollowUp={() => openFollowUp(item)}
                  onSend={() => {
                    if (!isSending)
                      sendProforma(undefined, SendApi.sendProforma(item.id));
                  }}
                  isSending={
                    isSending &&
                    sendingVars?.url === SendApi.sendProforma(item.id)
                  }
                  onDelete={() =>
                    DeletePerforma(undefined, SendApi.editProforma(item.id))
                  }
                  isDeleting={isDeleting}
                />
              ))}
            </div>
          )}
        </ListContent>
        <AddFollowUpModal
          ref={followUpRef}
          opportunityId={opportunity.id}
          isPending={isCreatingAction}
          onSubmit={handleFollowUpSubmit}
        />
      </div>
    </ListContainer>
  );
};

export default OpportunityProformas;
