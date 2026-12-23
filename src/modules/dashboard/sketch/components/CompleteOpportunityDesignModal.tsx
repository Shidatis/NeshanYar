"use client";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import RForm from "st/components/Form/RForm";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { validators } from "st/constants/validators";
import { SendApi } from "st/constants/api";
import ModalHeader from "@/components/modals/ModalHeader";
import ModalFooter from "@/components/modals/ModalFooter";
import { useDesignSalesOp } from "../../opportunity/useSalesOpportunities";
import { exportSnapshot } from "../commands/export/exportSnapshot";
import { pricingDocument } from "../commands/export/pricingDocument";
import type { SketchSession } from "../application/editor/SketchSession";
import type { SketchDocument } from "../domain/documents";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

export default function CompleteOpportunityDesignModal({ ref, exportSvg, session, opportunityId, isCurrent, onComplete }: {
  ref: ModalRefType;
  exportSvg: (doc: SketchDocument) => Promise<string | null>;
  session: SketchSession;
  opportunityId: string;
  isCurrent: () => boolean;
  onComplete: (svgUrl: string) => void;
}) {
  const { canOperate } = usePlanAccess();
  const canWriteDesign = canOperate("design");
  const notifyPlanLock = useNotifyPlanLock();
  const methods = useForm<{ title: string }>({ defaultValues: { title: "" } });
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const uploaded = useRef<{ document: SketchDocument; url: string; pricingUrl?: string } | null>(null);
  const { isOpen, close } = useModalController({
    ref,
    onOpen: () => {
      methods.reset({ title: "" });
      setError("");
      uploaded.current = null;
    },
  });
  const upload = useApiMutation<{ data?: { url?: string } }, FormData>({
    url: "/upload/file", method: "POST", hasSuccessToast: false, hasErrorToast: false,
  });
  const uploadSvg = async (svg: string, filename: string) => {
    const body = new FormData();
    body.append("file", new File([svg], filename, { type: "image/svg+xml" }));
    body.append("folder", "product");
    const result = await upload.mutateAsync({ url: "/upload/file", body });
    const url = result.data?.url?.trim();
    if (!url) throw new Error("آدرس فایل آپلودشده دریافت نشد.");
    return url;
  };
  const saveDesign = useDesignSalesOp(opportunityId);
  const setOpen = (open: boolean) => { if (!open && !busy.current) close(); };
  const submit = async ({ title }: { title: string }) => {
    if (!canWriteDesign) {
      notifyPlanLock?.("design");
      return;
    }
    if (busy.current || !isCurrent()) return;
    if (!title.trim()) { methods.setError("title", { message: "عنوان طرح را وارد کنید." }); return; }
    busy.current = true;
    setPending(true);
    setError("");
    try {
      const document = exportSnapshot(session);
      if (uploaded.current?.document !== document) {
        const pricing = pricingDocument(document);
        const svg = await exportSvg(document);
        if (!svg) { close(); return; }
        if (!isCurrent()) return;
        const pricingSvg = pricing === document ? svg : await exportSvg(pricing);
        if (!pricingSvg) { close(); return; }
        if (!isCurrent()) return;
        const url = await uploadSvg(svg, "Tabloyar-design.svg");
        if (!isCurrent()) return;
        const pricingUrl = pricingSvg === svg ? undefined : await uploadSvg(pricingSvg, "Tabloyar-pricing.svg");
        if (!isCurrent()) return;
        uploaded.current = { document, url, pricingUrl };
      }
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Tehran", calendar: "gregory", year: "numeric", month: "2-digit", day: "2-digit",
      }).formatToParts(new Date());
      const part = (type: string) => parts.find(value => value.type === type)?.value;
      const designDate = [part("year"), part("month"), part("day")].join("-");
      const response = await saveDesign.mutateAsync({
        url: SendApi.designSalesOp(opportunityId),
        body: { title: title.trim(), designDate, svgUrl: uploaded.current.url },
      });
      if (!isCurrent()) return;
      const data = (response as { data?: { svgUrl?: unknown } } | null)?.data;
      if (typeof data?.svgUrl !== "string" || !data.svgUrl.trim()) {
        throw new Error("طرح ثبت شد، اما svgUrl در پاسخ ثبت طرح دریافت نشد.");
      }
      const pricingUrl = uploaded.current.pricingUrl ?? data.svgUrl.trim();
      close();
      onComplete(pricingUrl);
    } catch (failure) {
      if (isCurrent()) setError(failure instanceof Error ? failure.message : "ثبت طرح انجام نشد.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  };
  return <ResponsiveModal isOpen={isOpen} onOpenChange={setOpen}
    modalName="اتمام طراحی" desktopModalClassName="w-full max-w-[600px]">
    <RForm methods={methods} onSubmit={submit} className="gap-16x flex flex-col">
      <ModalHeader title="اتمام طراحی" onOpenChange={setOpen} />
      <RField Component={TextInput} name="title" label="عنوان طرح" validate={validators.required} />
      {error && <p role="alert" className="body-base text-font-error">{error}</p>}
      <ModalFooter onOpenChange={setOpen} submitButtonText="ثبت طرح و محاسبه قیمت" isPending={pending} planLocked={!canWriteDesign} planFeature="design" />
    </RForm>
  </ResponsiveModal>;
}
