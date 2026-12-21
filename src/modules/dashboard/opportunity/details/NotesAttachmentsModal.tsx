"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useId, useLayoutEffect, useState, type Ref } from "react";
import { Pressable } from "react-aria-components";
import { useForm } from "react-hook-form";
import FileUploadProvider, {
  type UploadedFileAttachment,
} from "st/components/Form/FileUpload/FileUploadProvider";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import type { SalesOpNote } from "../opportunity.types";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

type NoteKind = NonNullable<SalesOpNote["type"]>;

type FormValues = {
  text: string;
  fileName: string;
  file: UploadedFileAttachment | null;
};

const DEFAULT_VALUES: FormValues = { text: "", fileName: "", file: null };
type SaveNoteBody = {
  content?: string;
  fileName?: string;
  attachment?: UploadedFileAttachment;
};
type CreateNoteBody = SaveNoteBody & { type: NoteKind };

const validateContent = (value: string) =>
  validators.required(value.trim()) ??
  (value.trim().length < 10
    ? "متن یادداشت باید حداقل 10 کاراکتر باشد."
    : undefined);

const COPY = {
  note: {
    title: "افزودن یادداشت جدید",
    description: "یادداشت جدید را اضافه کنید.",
    label: "متن یادداشت",
    placeholder: "توضیحات مربوط به یادداشت را وارد کنید",
    submit: "ثبت یادداشت",
  },
  file: {
    title: "بارگذاری فایل جدید",
    description: "فایل جدید را اضافه کنید.",
    submit: "ثبت فایل",
  },
  edit: {
    title: "ویرایش یادداشت",
    description: "متن یا پیوست یادداشت را ویرایش کنید.",
    submit: "ذخیره تغییرات",
  },
};

type AttachmentPickerProps = {
  ref?: Ref<HTMLButtonElement>;
  value: UploadedFileAttachment | null;
  onBlur: () => void;
  onChange: (file: UploadedFileAttachment) => void;
  errorMessage?: string;
  isDisabled: boolean;
  onUploadingChange: (uploading: boolean) => void;
};

const AttachmentTrigger = ({
  buttonRef,
  onBlur,
  isUploading,
  onUploadingChange,
  isDisabled,
  errorId,
  fileName,
  hasFile,
}: Pick<
  AttachmentPickerProps,
  "onBlur" | "onUploadingChange" | "isDisabled"
> & {
  buttonRef?: Ref<HTMLButtonElement>;
  isUploading: boolean;
  errorId?: string;
  fileName?: string;
  hasFile: boolean;
}) => {
  useLayoutEffect(() => {
    onUploadingChange(isUploading);
  }, [isUploading, onUploadingChange]);

  return (
    <Pressable isDisabled={isDisabled || isUploading}>
      <button
        ref={buttonRef}
        type="button"
        onBlur={onBlur}
        disabled={isDisabled || isUploading}
        aria-describedby={errorId}
        className="focus-ring gap-8x p-12x rounded-8r flex min-h-[120px] w-full min-w-0 cursor-pointer flex-col items-center justify-center text-center disabled:cursor-wait"
      >
        <span
          className="body-base text-font-brand max-w-full truncate"
          dir="auto"
        >
          {fileName ?? "فایل خود را اینجا رها کنید"}
        </span>
        <span className="body-xs text-font-neutral" aria-live="polite">
          {isUploading
            ? "در حال بارگذاری فایل…"
            : hasFile
              ? "برای جایگزینی فایل کلیک کنید"
              : "یا برای انتخاب فایل کلیک کنید"}
        </span>
      </button>
    </Pressable>
  );
};

const AttachmentPicker = ({
  ref,
  value,
  onBlur,
  onChange,
  errorMessage,
  isDisabled,
  onUploadingChange,
}: AttachmentPickerProps) => {
  const labelId = useId();
  const errorId = `${labelId}-error`;

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="field-frame gap-8x flex flex-col"
    >
      <span className="body-base" id={labelId}>
        بارگذاری فایل
      </span>
      <FileUploadProvider
        restType="product"
        slug="/upload/file"
        useDropZone
        isDropZoneDisabled={isDisabled}
        dropZoneClassName="rounded-8r border-border-brandSubtle bg-surface-brandSubtle drop-target:border-border-brand border border-dashed"
        onSelect={(url, file) =>
          onChange({
            key: file.key ?? "",
            url,
            originalName: file.originalName || file.name,
            mimeType: file.mimeType || file.type,
            size: Number(file.size),
          })
        }
      >
        {({ isUploading, selectedFile }) => (
          <AttachmentTrigger
            buttonRef={ref}
            onBlur={onBlur}
            isUploading={isUploading}
            onUploadingChange={onUploadingChange}
            isDisabled={isDisabled}
            errorId={errorMessage ? errorId : undefined}
            fileName={isUploading ? selectedFile?.name : value?.originalName}
            hasFile={Boolean(value)}
          />
        )}
      </FileUploadProvider>
      {errorMessage && (
        <p
          id={errorId}
          role="alert"
          className="field-frame-error body-xs text-font-error"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
};

const NotesAttachmentsModal = ({
  ref,
  kind,
  opportunityId,
}: {
  ref: ModalRefType;
  kind: NoteKind;
  opportunityId: string;
}) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const methods = useForm<FormValues>({ defaultValues: DEFAULT_VALUES });
  const [isUploading, setIsUploading] = useState(false);
  const {
    isOpen,
    close,
    payload: note,
  } = useModalController<SalesOpNote>({
    ref,
    onOpen: (note: SalesOpNote | undefined) => {
      setIsUploading(false);
      methods.reset({
        ...DEFAULT_VALUES,
        text: note?.content ?? "",
        file: note?.attachment ?? null,
      });
    },
  });
  const copy = note ? COPY.edit : COPY[kind];
  const invalidateQueries = [GetApi.salesOpNotes.key(opportunityId)];
  const create = useApiMutation<unknown, CreateNoteBody>({
    url: SendApi.salesOpNotes(opportunityId),
    invalidateQueries,
    successMessage: kind === "note" ? "یادداشت ثبت شد" : "فایل ثبت شد",
    onSuccess: close,
  });
  const update = useApiMutation<unknown, SaveNoteBody>({
    url: note ? SendApi.salesOpNote(opportunityId, note.id) : "",
    method: "PATCH",
    invalidateQueries,
    successMessage: "یادداشت به‌روزرسانی شد",
    onSuccess: close,
  });
  const isSaving = create.isPending || update.isPending;
  const isBusy = isUploading || isSaving;
  const onOpenChange = (open: boolean) => {
    if (!open && !isBusy) close();
  };

  const handleSubmit = ({ text, fileName, file }: FormValues) => {
    if (isBusy) return;
    const body: SaveNoteBody = {};
    if (kind === "note") body.content = text.trim();
    else body.fileName = fileName.trim();
    if (
      file &&
      (!note ||
        file.key !== note.attachment?.key ||
        file.url !== note.attachment?.url)
    ) {
      body.attachment = file;
    }
    if (note) update.mutate(body);
    else create.mutate({ ...body, type: kind });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={!isBusy}
      modalName={copy.title}
      desktopModalClassName="max-w-[600px]"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title={copy.title}
          description={copy.description}
          onOpenChange={onOpenChange}
        />
        <div className="gap-16x flex flex-col">
          {kind === "note" ? (
            <RField
              name="text"
              label={COPY.note.label}
              placeholder={COPY.note.placeholder}
              Component={TextAreaInput}
              rows={5}
              isDisabled={isSaving}
              validate={validateContent}
            />
          ) : (
            <RField
              name="fileName"
              label="عنوان فایل"
              placeholder="مثلاً: فایل طراحی تابلویار"
              Component={TextInput}
              isDisabled={isSaving}
              validate={(value: string) => validators.required(value.trim())}
            />
          )}
          <RField
            name="file"
            Component={AttachmentPicker}
            validate={kind === "file" ? validators.required : undefined}
            isDisabled={isSaving}
            onUploadingChange={setIsUploading}
          />
        </div>
        <ModalFooter
          onOpenChange={onOpenChange}
          submitButtonText={copy.submit}
          cancelButtonText="لغو و بازگشت"
          isPending={isBusy}
          planLocked={!canWriteCrm}
          planFeature="crm"
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default NotesAttachmentsModal;
