"use client";

import { StepTransition } from "@/modules/auth/StepTransition";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ResponsiveModal } from "st/components/Modal";
import { AllTab } from "st/constants/tabular";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import ModalHeader from "../ModalHeader";
import { FollowUpSteps } from "./FollowUpModalParts";
import { SCREEN_STEPS, SCREEN_TITLES } from "./followUpModal.constants";
import { MOCK_FOLLOW_UP_OPPORTUNITY } from "./followUpModal.mock";
import type {
  FollowUpCallbacks,
  FollowUpPayload,
  FollowUpScreen,
  ProformaSendChannel,
} from "./followUpModal.types";
import { useShareProforma } from "./shareProforma";
import ChangePhoneStep from "./steps/ChangePhoneStep";
import CloseOpportunityStep from "./steps/CloseOpportunityStep";
import CongratsStep from "./steps/CongratsStep";
import ConvertStep from "./steps/ConvertStep";
import DetailStep from "./steps/DetailStep";
import FollowUpDateStep from "./steps/FollowUpDateStep";
import NextActionStep from "./steps/NextActionStep";
import ProformaDetailStep from "./steps/ProformaDetailStep";
import ProformaListStep from "./steps/ProformaListStep";
import ResultStep from "./steps/ResultStep";
import SendProformaStep from "./steps/SendProformaStep";
import SendSuccessStep from "./steps/SendSuccessStep";

type Props = FollowUpCallbacks & { ref: ModalRefType };

/** مدال پیگیری اقدام (چندمرحله‌ای) */
const FollowUpModal = ({ ref, ...callbacks }: Props) => {
  const router = useRouter();
  const [task, setTask] = useState<FollowUpPayload | null>(null);
  const [opportunity, setOpportunity] = useState(MOCK_FOLLOW_UP_OPPORTUNITY);
  const [history, setHistory] = useState<FollowUpScreen[]>(["detail"]);
  const [proformaId, setProformaId] = useState<string>();
  const [sendChannel, setSendChannel] = useState<ProformaSendChannel>("sms");
  const shareProforma = useShareProforma();

  const { isOpen, close } = useModalController<FollowUpPayload>({
    ref,
    onOpen: (data) => {
      setTask(data ?? null);
      setOpportunity(MOCK_FOLLOW_UP_OPPORTUNITY);
      setHistory(["detail"]);
      setProformaId(undefined);
      setSendChannel("sms");
    },
  });

  const setIsOpen = (open: boolean) => {
    if (!open) close();
  };

  const screen = history[history.length - 1];
  const go = (next: FollowUpScreen) => setHistory((prev) => [...prev, next]);
  const back = () => setHistory((prev) => prev.slice(0, -1));

  const proforma = opportunity.proformas.find((p) => p.id === proformaId);
  const finalProforma =
    opportunity.proformas.find((p) => p.isFinal) ?? opportunity.proformas[0];

  const openProforma = (id: string, next: FollowUpScreen) => {
    setProformaId(id);
    go(next);
  };

  const goToProformaForm = (params: URLSearchParams) => {
    close();
    router.push(`${AllTab.performaInvoicesForm.link}?${params}`);
  };

  /** Shares on the chosen channel, then reports it and shows the success screen. */
  const sendProforma = async () => {
    if (!proforma) return;
    const phone = opportunity.customerPhone;
    const isShared = await shareProforma({
      channel: sendChannel,
      proforma,
      customerName: opportunity.customerName,
      phone,
    });
    if (!isShared) return;
    callbacks.onSendProforma?.({
      proformaId: proforma.id,
      channel: sendChannel,
      phone,
    });
    go("sendSuccess");
  };

  const finishWith = <T,>(callback: ((value: T) => void) | undefined) => {
    return (value: T) => {
      callback?.(value);
      close();
    };
  };

  if (!task) return null;

  const renderScreen = () => {
    switch (screen) {
      case "detail":
        return (
          <DetailStep
            dueAt={task.dueAt}
            phone={opportunity.customerPhone}
            proforma={finalProforma}
            owner={opportunity.owner}
            ownerOptions={opportunity.ownerOptions}
            onSaveOwner={(owner) => {
              callbacks.onChangeOwner?.(owner);
              setOpportunity((prev) => ({ ...prev, owner }));
            }}
            onSubmit={() => go("result")}
          />
        );
      case "result":
        return (
          <ResultStep
            onAnswered={() => go("nextAction")}
            onNoAnswer={() => go("reschedule")}
            onCancelled={() => {
              callbacks.onCancelOpportunity?.();
              close();
            }}
            onSaveConversation={finishWith(callbacks.onSaveConversation)}
          />
        );
      case "nextAction":
        return (
          <NextActionStep
            onSendProforma={() => go("proformaList")}
            onAwaitCustomer={() => go("awaitCustomer")}
            onConvert={() => go("convert")}
            onCloseOpportunity={() => go("closeOpportunity")}
            onSaveCustomResult={finishWith(callbacks.onSaveCustomResult)}
            onBack={back}
          />
        );
      case "reschedule":
        return (
          <FollowUpDateStep
            hintTitle="هنوز پاسخی دریافت نشد"
            hintDescription="زمان پیگیری بعدی را برای یادآوری مشخص کنید."
            onSubmit={finishWith(callbacks.onReschedule)}
            onBack={back}
          />
        );
      case "awaitCustomer":
        return (
          <FollowUpDateStep
            hintTitle="منتظر پاسخ مشتری"
            hintDescription="یک تاریخ برای پیگیری بعدی با مشتری مشخص کنید"
            onSubmit={finishWith(callbacks.onAwaitCustomer)}
            onBack={back}
          />
        );
      case "proformaList":
        return (
          <ProformaListStep
            stage={opportunity.stage}
            proformas={opportunity.proformas}
            onView={(id) => openProforma(id, "proformaDetail")}
            onSend={(id) => openProforma(id, "sendProforma")}
            onCreate={() =>
              goToProformaForm(
                new URLSearchParams({
                  opportunityId: task.opportunityId,
                  opportunityTitle: task.opportunityTitle,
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
            customerName={opportunity.customerName}
            opportunityTitle={task.opportunityTitle}
            stage={opportunity.stage}
            onEdit={() =>
              goToProformaForm(new URLSearchParams({ id: proforma.id }))
            }
            onBack={back}
          />
        ) : null;
      case "sendProforma":
        return (
          <SendProformaStep
            stage={opportunity.stage}
            phone={opportunity.customerPhone}
            channel={sendChannel}
            onChannelChange={setSendChannel}
            onChangePhone={() => go("changePhone")}
            onSend={() => void sendProforma()}
            onBack={back}
          />
        );
      case "changePhone":
        return (
          <ChangePhoneStep
            stage={opportunity.stage}
            phone={opportunity.customerPhone}
            onSave={(phone) => {
              callbacks.onChangePhone?.(phone);
              setOpportunity((prev) => ({ ...prev, customerPhone: phone }));
              back();
            }}
            onCancel={back}
          />
        );
      case "sendSuccess":
        return (
          <SendSuccessStep
            customerName={opportunity.customerName}
            channel={sendChannel}
            onClose={close}
          />
        );
      case "convert":
        return (
          <ConvertStep
            stage={opportunity.stage}
            onConvert={() => {
              callbacks.onConvertToProject?.();
              go("congrats");
            }}
            onBack={back}
          />
        );
      case "congrats":
        return (
          <CongratsStep
            stage={opportunity.stage}
            opportunityTitle={task.opportunityTitle}
            onClose={close}
          />
        );
      case "closeOpportunity":
        return (
          <CloseOpportunityStep
            onSubmit={finishWith(callbacks.onCloseOpportunity)}
            onBack={back}
          />
        );
    }
  };

  const title = screen === "detail" ? task.actionTitle : SCREEN_TITLES[screen];
  const description =
    screen === "detail" ? task.opportunityTitle : opportunity.customerName;
  const steps = SCREEN_STEPS[screen];

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-[480px] max-w-[92vw]"
      modalName="follow-up"
    >
      <StepTransition stepKey={screen}>
        {title && (
          <ModalHeader
            title={title}
            description={description}
            onOpenChange={setIsOpen}
          />
        )}
        {steps && <FollowUpSteps {...steps} />}
        {renderScreen()}
      </StepTransition>
    </ResponsiveModal>
  );
};

export default FollowUpModal;
