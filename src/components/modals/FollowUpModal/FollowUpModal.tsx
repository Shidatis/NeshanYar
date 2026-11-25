"use client";

import { StepTransition } from "@/modules/auth/StepTransition";
import {
  useCreateSalesOpAction,
  useRecordSalesOpActionResult,
  type RecordActionResultBody,
  type SalesOpActionResult,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import { ResponsiveModal } from "st/components/Modal";
import { AllTab } from "st/constants/tabular";
import { ModalRefType, useModalController, useModalRef } from "st/hooks/ModalRef";
import { useToast } from "st/hooks/useToast";
import { useUserStore } from "st/store/user";
import AddFollowUpModal, {
  toCreateSalesOpActionBody,
  type AddFollowUpForm,
} from "../AddFollowUpModal/AddFollowUpModal";
import { getFollowUpType } from "@/components/modals/AddFollowUpModal/followUp.constants";
import ModalHeader from "../ModalHeader";
import { FollowUpSteps } from "./FollowUpModalParts";
import {
  FOLLOW_UP_DEV_DEFAULT_ACTION_TYPE,
  getRelatedOutcomeOptions,
  RELATED_OUTCOME_ACTION_TYPES,
  NEGOTIATION_DISAGREE_REASON_LABELS,
  RELATED_OUTCOME_APPROVED,
  RELATED_OUTCOME_LABELS,
  RELATED_OUTCOME_SKIPPABLE,
  SCREEN_STEPS,
  SCREEN_TITLES,
} from "./followUpModal.constants";
import { useFollowUpProformas } from "./followUpProformas";
import {
  claimFollowUpReturn,
  FOLLOW_UP_RETURN_PARAM,
  saveFollowUpReturn,
} from "./followUpReturn";
import type {
  FollowUpCallbacks,
  FollowUpPayload,
  FollowUpScreen,
  ProformaSendChannel,
  RelatedOutcomeNextAction,
} from "./followUpModal.types";
import { useShareProforma } from "./shareProforma";
import ChangePhoneStep from "./steps/ChangePhoneStep";
import CloseOpportunityStep from "./steps/CloseOpportunityStep";
import CongratsStep from "./steps/CongratsStep";
import ConversationFormStep from "./steps/ConversationFormStep";
import ConvertStep from "./steps/ConvertStep";
import DesignCustomResultStep from "./steps/DesignCustomResultStep";
import DesignFollowUpStep from "./steps/DesignFollowUpStep";
import DesignNextActionStep from "./steps/DesignNextActionStep";
import DetailStep from "./steps/DetailStep";
import FollowUpDateStep from "./steps/FollowUpDateStep";
import NegotiationDisagreeStep from "./steps/NegotiationDisagreeStep";
import NextActionStep from "./steps/NextActionStep";
import OutcomeApprovedStep from "./steps/OutcomeApprovedStep";
import ProformaDetailStep from "./steps/ProformaDetailStep";
import ProformaListStep from "./steps/ProformaListStep";
import ResultStep from "./steps/ResultStep";
import SendProformaStep from "./steps/SendProformaStep";
import SendSuccessStep from "./steps/SendSuccessStep";

type Props = FollowUpCallbacks & { ref: ModalRefType };

/** تا آماده‌شدن بک‌اند برای nextStepهای جدید، mutate زده نمی‌شود */
const DISABLE_FOLLOW_UP_MUTATE = true;

const SUCCESS_MESSAGES = {
  saved: "نتیجه پیگیری ثبت شد",
  nextFollowUp: "پیگیری بعدی ثبت شد",
  closed: "فرصت فروش بسته شد",
};

const getSuccessMessage = ({ nextStep, dueAt }: RecordActionResultBody) => {
  if (nextStep === "close_opportunity") return SUCCESS_MESSAGES.closed;
  return dueAt ? SUCCESS_MESSAGES.nextFollowUp : SUCCESS_MESSAGES.saved;
};

/** مدال پیگیری اقدام (چندمرحله‌ای) */
const FollowUpModal = ({ ref, ...callbacks }: Props) => {
  const router = useRouter();
  const [task, setTask] = useState<FollowUpPayload | null>(null);
  const [customerPhone, setCustomerPhone] = useState<string>();
  const [nextPhone, setNextPhone] = useState<string>();
  const [proformaOwner, setProformaOwner] = useState<ComboOption>();
  const [proformaDueAt, setProformaDueAt] = useState<string>();
  const [history, setHistory] = useState<FollowUpScreen[]>(["detail"]);
  const [proformaId, setProformaId] = useState<string>();
  const [sendChannel, setSendChannel] = useState<ProformaSendChannel>("sms");
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [outcomeAction, setOutcomeAction] =
    useState<RelatedOutcomeNextAction>();
  const [outcomeResult, setOutcomeResult] =
    useState<SalesOpActionResult>("customer_answered");
  const addActionRef = useModalRef();
  const shareProforma = useShareProforma();
  const { showToast } = useToast();

  const resetOutcomeState = () => {
    setOutcomeAction(undefined);
    setOutcomeResult("customer_answered");
  };

  const {
    isOpen,
    close,
    setIsOpen: setModalOpen,
  } = useModalController<FollowUpPayload>({
    ref,
    onOpen: (data) => {
      setTask(data ?? null);
      setCustomerPhone(data?.customerPhone);
      setNextPhone(undefined);
      setProformaOwner(undefined);
      setProformaDueAt(undefined);
      setHistory(data?.resumeHistory?.length ? data.resumeHistory : ["detail"]);
      setProformaId(data?.resumeProformaId);
      setSendChannel("sms");
      setFileUrl(null);
      resetOutcomeState();
    },
  });

  useEffect(() => {
    const state = claimFollowUpReturn(window.location.pathname);
    if (!state) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTask(state.payload);
    setCustomerPhone(state.payload.customerPhone);
    setNextPhone(undefined);
    setHistory(state.history.length ? state.history : ["detail"]);
    setProformaId(state.proformaId);
    setSendChannel("sms");
    setFileUrl(null);
    resetOutcomeState();
    setModalOpen(true);
  }, [setModalOpen]);

  const { proformas } = useFollowUpProformas(
    isOpen ? task?.opportunityId : undefined,
  );

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const screen = history[history.length - 1];
  const go = (next: FollowUpScreen) => setHistory((prev) => [...prev, next]);
  const back = () => setHistory((prev) => prev.slice(0, -1));

  const handleRecorded = (body: RecordActionResultBody) => {
    if (body.nextStep === "send_final_proforma") {
      go("sendSuccess");
      return;
    }
    if (body.nextStep === "convert_to_project") {
      go("congrats");
      return;
    }
    if (
      body.nextStep &&
      RELATED_OUTCOME_APPROVED.includes(
        body.nextStep as (typeof RELATED_OUTCOME_APPROVED)[number],
      )
    ) {
      go("outcomeApproved");
      return;
    }
    showToast({
      type: "success",
      content: getSuccessMessage(body),
      hasClose: true,
      duration: 2000,
    });
    close();
  };

  const recordAction = useRecordSalesOpActionResult(
    task?.opportunityId,
    task?.actionId,
    { onSuccess: handleRecorded },
  );
  const { mutate: createAction, isPending: isCreatingAction } =
    useCreateSalesOpAction(task?.opportunityId, {
      onSuccess: () => {
        addActionRef.current?.close();
        close();
      },
    });
  const recordResult = (body: RecordActionResultBody, owner?: ComboOption) => {
    const withFile = fileUrl ? { ...body, fileUrl } : body;
    const payload =
      owner && String(owner.id) !== String(task?.owner?.id)
        ? { ...withFile, responsibleUserId: String(owner.id) }
        : withFile;

    if (DISABLE_FOLLOW_UP_MUTATE) {
      handleRecorded(payload);
      return;
    }
    recordAction.mutate(payload);
  };
  const isRecording = !DISABLE_FOLLOW_UP_MUTATE && recordAction.isPending;

  const handleAddActionSubmit = (values: AddFollowUpForm) => {
    const body = toCreateSalesOpActionBody(
      values,
      useUserStore.getState().user?.id,
    );
    if (!body) return;
    if (DISABLE_FOLLOW_UP_MUTATE) {
      addActionRef.current?.close();
      close();
      return;
    }
    createAction(body);
  };

  const proforma = proformas.find((p) => p.id === proformaId);
  const finalProforma = proformas.find((p) => p.isFinal) ?? proformas[0];

  const sendPhone = customerPhone ?? proforma?.customerPhone;

  const openProforma = (id: string, next: FollowUpScreen) => {
    setProformaOwner(undefined);
    setProformaDueAt(undefined);
    setProformaId(id);
    go(next);
  };

  const goToProformaForm = (params: URLSearchParams) => {
    if (task) {
      saveFollowUpReturn({
        href: `${window.location.pathname}${window.location.search}`,
        history,
        payload: task,
        proformaId: params.get("id") ?? proformaId,
      });
    }
    params.set(FOLLOW_UP_RETURN_PARAM, "1");
    close();
    router.push(`${AllTab.performaInvoicesForm.link}?${params}`);
  };

  const sendProforma = async (channel: ProformaSendChannel) => {
    if (!proforma) return;
    setSendChannel(channel);
    const isShared = await shareProforma({
      channel,
      proforma,
      customerName: proforma.customerName,
    });
    if (!isShared) return;
    recordResult(
      {
        result: "customer_answered",
        nextStep: "send_final_proforma",
        proformaId: proforma.id,
        ...(proformaDueAt ? { dueAt: proformaDueAt } : {}),
        ...(nextPhone ? { phone: nextPhone } : {}),
      },
      proformaOwner,
    );
  };

  if (!task) return null;

  /** تا وقتی بک‌اند type نفرستد، از پیش‌فرض موقت توسعه استفاده می‌شود */
  const actionType = task.actionType ?? FOLLOW_UP_DEV_DEFAULT_ACTION_TYPE;
  const usesRelatedOutcomeFlow =
    RELATED_OUTCOME_ACTION_TYPES.includes(actionType);
  const isConversationAction = actionType === "conversations";
  const relatedOutcomeOptions = getRelatedOutcomeOptions(actionType);
  const actionTypeLabel =
    task.actionTypeLabel ?? getFollowUpType(actionType)?.label;

  const openOutcomeFollowUp = (
    action: RelatedOutcomeNextAction,
    result: SalesOpActionResult = "customer_answered",
  ) => {
    setOutcomeAction(action);
    setOutcomeResult(result);
    go("designFollowUp");
  };

  const handleRelatedNextAction = (action: RelatedOutcomeNextAction) => {
    if (action === "close_opportunity") {
      go("closeOpportunity");
      return;
    }
    if (action === "custom") {
      go("designCustom");
      return;
    }
    if (action === "negotiation_disagreed") {
      go("negotiationDisagree");
      return;
    }
    if (RELATED_OUTCOME_APPROVED.includes(action)) {
      setOutcomeAction(action);
      setOutcomeResult("customer_answered");
      recordResult({
        result: "customer_answered",
        nextStep: action,
      });
      return;
    }
    openOutcomeFollowUp(action);
  };

  const recordOutcomeFollowUp = (owner?: ComboOption, dueAt?: string) => {
    if (!outcomeAction) return;
    recordResult(
      {
        result: outcomeResult,
        nextStep: outcomeAction,
        ...(dueAt ? { dueAt } : {}),
      },
      owner,
    );
  };

  const renderScreen = () => {
    switch (screen) {
      case "detail":
        return (
          <DetailStep
            dueAt={task.dueAt}
            phone={customerPhone}
            proforma={finalProforma}
            owner={task.owner}
            onSubmit={() => go("result")}
          />
        );
      case "result":
        return (
          <ResultStep
            answeredLabel={
              isConversationAction ? "ثبت مکالمه جدید" : "مشتری پاسخ داد"
            }
            showFileUpload={!isConversationAction}
            fileUrl={fileUrl}
            onFileChange={setFileUrl}
            onAnswered={() =>
              go(isConversationAction ? "conversationForm" : "nextAction")
            }
            onNoAnswer={() => {
              if (usesRelatedOutcomeFlow) {
                openOutcomeFollowUp("wait_for_customer", "no_response");
                return;
              }
              go("reschedule");
            }}
            onCancelled={() => recordResult({ result: "cancelled" })}
            isSubmitting={isRecording}
            isCancelling={
              isRecording && recordAction.variables?.body.result === "cancelled"
            }
          />
        );
      case "conversationForm":
        return (
          <ConversationFormStep
            owner={task.owner}
            onSubmit={(values) =>
              recordResult({
                result: "customer_answered",
                nextStep: "custom",
                note: values.note,
                needsFollowUp: values.needsFollowUp,
                ...(values.fileUrl ? { fileUrl: values.fileUrl } : {}),
                ...(values.dueAt ? { dueAt: values.dueAt } : {}),
                ...(values.reminderMinutes != null
                  ? { reminderMinutes: values.reminderMinutes }
                  : {}),
                ...(values.responsibleUserId
                  ? { responsibleUserId: values.responsibleUserId }
                  : {}),
              })
            }
            isSubmitting={isRecording}
            onBack={back}
          />
        );
      case "nextAction":
        return usesRelatedOutcomeFlow ? (
          <DesignNextActionStep
            options={relatedOutcomeOptions}
            onSelect={handleRelatedNextAction}
            onBack={back}
            isSubmitting={isRecording}
          />
        ) : (
          <NextActionStep
            onSendProforma={() => go("proformaList")}
            onAwaitCustomer={() => go("awaitCustomer")}
            onConvert={() => go("convert")}
            onCloseOpportunity={() => go("closeOpportunity")}
            onSaveCustomResult={(note) =>
              recordResult({
                result: "customer_answered",
                nextStep: "custom",
                note,
              })
            }
            isSubmitting={isRecording}
            onBack={back}
          />
        );
      case "negotiationDisagree":
        return (
          <NegotiationDisagreeStep
            onSelect={(reason) =>
              recordResult({
                result: "customer_answered",
                nextStep: "negotiation_disagreed",
                disagreementReason: reason,
                note: NEGOTIATION_DISAGREE_REASON_LABELS[reason],
              })
            }
            onBack={back}
            isSubmitting={isRecording}
          />
        );
      case "designFollowUp": {
        const action = outcomeAction ?? "wait_for_customer";
        return (
          <DesignFollowUpStep
            hintTitle={RELATED_OUTCOME_LABELS[action]}
            hintDescription="زمان پیگیری بعدی و مسئول پرونده را مشخص کنید."
            owner={task.owner}
            allowSkipFollowUp={RELATED_OUTCOME_SKIPPABLE.includes(action)}
            onSubmit={(dueAt, owner) => recordOutcomeFollowUp(owner, dueAt)}
            onSkipFollowUp={(owner) => recordOutcomeFollowUp(owner)}
            isSubmitting={isRecording}
            onBack={back}
          />
        );
      }
      case "designCustom":
        return (
          <DesignCustomResultStep
            owner={task.owner}
            onSubmit={({ note, dueAt }, owner) =>
              recordResult(
                {
                  result: "customer_answered",
                  nextStep: "custom",
                  note,
                  ...(dueAt ? { dueAt } : {}),
                },
                owner,
              )
            }
            isSubmitting={isRecording}
            onBack={back}
          />
        );
      case "outcomeApproved":
        return (
          <OutcomeApprovedStep
            outcomeLabel={
              RELATED_OUTCOME_LABELS[outcomeAction ?? "design_approved"]
            }
            onAddNewAction={() => addActionRef.current?.open()}
            onBack={back}
            isSubmitting={isCreatingAction}
          />
        );
      case "reschedule":
        return (
          <FollowUpDateStep
            hintTitle="هنوز پاسخی دریافت نشد"
            hintDescription="زمان پیگیری بعدی را برای یادآوری مشخص کنید."
            owner={task.owner}
            onSubmit={(dueAt, owner) =>
              recordResult({ result: "no_response", dueAt }, owner)
            }
            isSubmitting={isRecording}
            onBack={back}
          />
        );
      case "awaitCustomer":
        return (
          <FollowUpDateStep
            hintTitle="منتظر پاسخ مشتری"
            hintDescription="یک تاریخ برای پیگیری بعدی با مشتری مشخص کنید"
            owner={task.owner}
            onSubmit={(dueAt, owner) =>
              recordResult(
                {
                  result: "customer_answered",
                  nextStep: "wait_for_customer",
                  dueAt,
                },
                owner,
              )
            }
            isSubmitting={isRecording}
            onBack={back}
          />
        );
      case "proformaList":
        return (
          <ProformaListStep
            stage={task.stage}
            proformas={proformas}
            onView={(id) => openProforma(id, "proformaDetail")}
            onSend={(id) => openProforma(id, "sendProforma")}
            onCreate={() =>
              goToProformaForm(
                new URLSearchParams({
                  opportunityId: task.opportunityId,
                  opportunityTitle: task.opportunityTitle,
                  ...(task.customerId
                    ? {
                        customerId: task.customerId,
                        customerName: task.customerName ?? "",
                      }
                    : {}),
                }),
              )
            }
            onBack={back}
          />
        );
      case "proformaDetail":
        return proforma ? (
          <ProformaDetailStep
            proforma={proforma}
            opportunityTitle={task.opportunityTitle}
            stage={task.stage}
            onEdit={() =>
              goToProformaForm(new URLSearchParams({ id: proforma.id }))
            }
            onBack={back}
          />
        ) : null;
      case "sendProforma":
        return (
          <SendProformaStep
            stage={task.stage}
            phone={sendPhone}
            owner={proformaOwner ?? task.owner}
            onChangeOwner={(owner) => setProformaOwner(owner ?? undefined)}
            dueAt={proformaDueAt}
            onChangeDueAt={setProformaDueAt}
            onChangePhone={() => go("changePhone")}
            onShare={() => void sendProforma("social")}
            onSend={() => void sendProforma("sms")}
            isSubmitting={isRecording}
            onBack={back}
          />
        );
      case "changePhone":
        return (
          <ChangePhoneStep
            stage={task.stage}
            phone={sendPhone}
            onSave={(phone) => {
              setNextPhone(phone);
              setCustomerPhone(phone);
              callbacks.onChangePhone?.(phone);
              back();
            }}
            onCancel={back}
          />
        );
      case "sendSuccess":
        return proforma ? (
          <SendSuccessStep
            customerName={proforma.customerName}
            channel={sendChannel}
            onClose={close}
          />
        ) : null;
      case "convert":
        return (
          <ConvertStep
            stage={task.stage}
            onConvert={() =>
              recordResult({
                result: "customer_answered",
                nextStep: "convert_to_project",
              })
            }
            isSubmitting={isRecording}
            onBack={back}
          />
        );
      case "congrats":
        return (
          <CongratsStep
            stage={task.stage}
            opportunityTitle={task.opportunityTitle}
            onClose={close}
          />
        );
      case "closeOpportunity":
        return (
          <CloseOpportunityStep
            onSubmit={(note) =>
              recordResult({
                result: "customer_answered",
                nextStep: "close_opportunity",
                note,
              })
            }
            isSubmitting={isRecording}
            onBack={back}
          />
        );
    }
  };

  const title = screen === "detail" ? task.actionTitle : SCREEN_TITLES[screen];
  const resultDescription = [
    task.customerName,
    actionTypeLabel ? `نوع اقدام: ${actionTypeLabel}` : null,
  ]
    .filter(Boolean)
    .join(" ");
  const description =
    screen === "detail"
      ? task.opportunityTitle
      : resultDescription || task.customerName || undefined;
  const steps = SCREEN_STEPS[screen];

  return (
    <>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        desktopModalClassName="w-[480px] max-w-[92vw]"
        modalName="follow-up"
      >
        <StepTransition stepKey={screen}>
          {title && (
            <ModalHeader
              title={title}
              description={description}
              onOpenChange={handleOpenChange}
            />
          )}
          {steps && <FollowUpSteps {...steps} />}
          {renderScreen()}
        </StepTransition>
      </ResponsiveModal>

      <AddFollowUpModal
        ref={addActionRef}
        opportunityId={task.opportunityId}
        isPending={isCreatingAction}
        onSubmit={handleAddActionSubmit}
      />
    </>
  );
};

export default FollowUpModal;
