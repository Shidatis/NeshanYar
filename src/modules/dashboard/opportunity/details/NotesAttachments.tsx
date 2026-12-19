"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { IconAdd, IconDownload, IconPin } from "icons";
import { useRef, useState } from "react";
import Button from "st/components/Button";
import { ListContainer, useListContainer } from "st/components/ListContainer";
import {
  ConfirmationModal,
  type ConfirmationModalRef,
} from "st/components/Modal";
import Spinner from "st/components/Spinner";
import TableErrorState from "st/components/Table/TableErrorState";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { saveBlob } from "st/hooks/useDownloadFile";
import { useModalRef } from "st/hooks/ModalRef";
import { APP_TIME_ZONE, cn } from "st/utils/utils";
import type { ActionAttachment, SalesOpNote } from "../opportunity.types";
import NotesAttachmentsModal from "./NotesAttachmentsModal";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

type NoteList = SalesOpNote[] | { items?: SalesOpNote[] };

const TYPE_FILTER = createListFilter("type", "نوع: همه موارد", [
  { id: "all", label: "نوع: همه موارد" },
  { id: "note", label: "یادداشت" },
  { id: "file", label: "فایل" },
]);

const isNote = (item: SalesOpNote) =>
  item.type ? item.type === "note" : Boolean(item.content?.trim());

const dateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
  timeZone: APP_TIME_ZONE,
});

const sizeFormatter = new Intl.NumberFormat("fa-IR-u-nu-latn", {
  maximumFractionDigits: 1,
});

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return sizeFormatter.format(bytes) + " B";
  if (bytes < 1024 ** 2) return sizeFormatter.format(bytes / 1024) + " KB";
  if (bytes < 1024 ** 3) return sizeFormatter.format(bytes / 1024 ** 2) + " MB";
  return sizeFormatter.format(bytes / 1024 ** 3) + " GB";
};

const NotesAttachmentsWrapper = ({
  opportunityId,
}: {
  opportunityId: string;
}) => (
  <ListContainer
    key={opportunityId}
    url={GetApi.salesOpNotes.url(opportunityId)}
    queryKey={GetApi.salesOpNotes.key(opportunityId)}
    hasPagination={false}
  >
    <NotesAttachments opportunityId={opportunityId} />
  </ListContainer>
);

const NotesAttachments = ({ opportunityId }: { opportunityId: string }) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const { data, isLoading, isError, refetch, filters, setFilters } =
    useListContainer();
  const showNotes = filters.type !== "file";
  const showFiles = filters.type !== "note";
  const noteModalRef = useModalRef();
  const fileModalRef = useModalRef();
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [pendingDelete, setPendingDelete] = useState<SalesOpNote | null>(null);
  const notesUrl = SendApi.salesOpNotes(opportunityId);
  const invalidateQueries = [GetApi.salesOpNotes.key(opportunityId)];

  const pin = useApiMutation<unknown, { isPinned: boolean }>({
    url: notesUrl,
    method: "PATCH",
    invalidateQueries,
    hasSuccessToast: false,
  });
  const remove = useApiMutation<unknown, undefined>({
    url: notesUrl,
    method: "DELETE",
    invalidateQueries,
    successMessage: "مورد حذف شد",
    onSuccess: () => {
      deleteRef.current?.close();
      setPendingDelete(null);
    },
  });

  const askDelete = (item: SalesOpNote) => {
    setPendingDelete(item);
    deleteRef.current?.open();
  };

  const confirmDelete = () => {
    if (pendingDelete && !remove.isPending) {
      remove.mutate(
        undefined,
        SendApi.salesOpNote(opportunityId, pendingDelete.id),
      );
    }
  };

  const result: NoteList | undefined = data?.data ?? data;
  const entries = Array.isArray(result) ? result : (result?.items ?? []);
  const noteItems: SalesOpNote[] = [];
  const fileItems: (SalesOpNote & { attachment: ActionAttachment })[] = [];
  for (const item of entries) {
    if (isNote(item)) noteItems.push(item);
    else if (item.attachment)
      fileItems.push({ ...item, attachment: item.attachment });
  }

  return (
    <div className="gap-16x flex w-full flex-col">
      <ListFiltersToolbar
        searchPlaceholder="جستجو براساس نام فایل یا یادداشت..."
        filters={[TYPE_FILTER]}
        sort={filters.sortDirection === "asc" ? "oldest" : "newest"}
        onSortChange={(sort) =>
          setFilters(
            { sortDirection: sort === "oldest" ? "asc" : "desc" },
            "add",
          )
        }
      />
      {isLoading && <Spinner className="mx-auto" />}
      {isError && <TableErrorState onRefetch={refetch} />}
      <div className="gap-16x flex w-full flex-col xl:flex-row xl:items-start">
        {showNotes && (
          <div className="bg-surface-default rounded-16r gap-24x p-16x flex min-w-0 grow flex-col">
            <div className="flex items-center justify-between">
              <h6 className="heading-b6">یادداشت‌ها</h6>
              <Button
                color="secondary"
                iconLeft={<IconAdd />}
                onPress={() => noteModalRef.current?.open()}
                planLocked={!canWriteCrm} planFeature="crm"
              >
                افزودن یادداشت جدید
              </Button>
            </div>
            <div className="gap-12x flex flex-col">
              {noteItems.map((item) => {
                const url = SendApi.salesOpNote(opportunityId, item.id);
                const isPinning = pin.isPending && pin.variables?.url === url;
                const isDeleting =
                  remove.isPending && remove.variables?.url === url;

                return (
                  <NoteCard
                    key={item.id}
                    item={item}
                    onPinChange={() =>
                      pin.mutate({ isPinned: !item.isPinned }, url)
                    }
                    onEdit={() => noteModalRef.current?.open(item)}
                    onDelete={() => askDelete(item)}
                    isPinning={isPinning}
                    isPinDisabled={!canWriteCrm || pin.isPending || isDeleting}
                    isDeleteDisabled={!canWriteCrm || remove.isPending || isPinning}
                    isEditDisabled={!canWriteCrm}
                    canWriteCrm={canWriteCrm}
                  />
                );
              })}
            </div>
          </div>
        )}
        {showFiles && (
          <div
            className={cn(
              "bg-surface-default rounded-16r gap-24x p-16x flex w-full flex-col",
              showNotes && "xl:max-w-125",
            )}
          >
            <div className="flex items-center justify-between">
              <h6 className="heading-b6">فایل‌ها</h6>
              <Button
                color="secondary"
                variant="outlined"
                iconLeft={<IconAdd />}
                onPress={() => fileModalRef.current?.open()}
                planLocked={!canWriteCrm} planFeature="crm"
              >
                بارگذاری فایل
              </Button>
            </div>
            <div className="gap-12x flex flex-col">
              {fileItems.map((item) => (
                <AttachmentCard
                  key={item.id}
                  attachment={item.attachment}
                  fileName={item.fileName}
                  authorName={item.authorName}
                  onDelete={() => askDelete(item)}
                  isDeleteDisabled={!canWriteCrm || remove.isPending}
                  canWriteCrm={canWriteCrm}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <NotesAttachmentsModal
        ref={noteModalRef}
        kind="note"
        opportunityId={opportunityId}
      />
      <NotesAttachmentsModal
        ref={fileModalRef}
        kind="file"
        opportunityId={opportunityId}
      />
      <ConfirmationModal
        ref={deleteRef}
        title={
          pendingDelete && isNote(pendingDelete) ? "حذف یادداشت" : "حذف فایل"
        }
        description="آیا از حذف این مورد مطمئن هستید؟"
        confirmButtonText="تایید حذف"
        isSubmiting={remove.isPending}
        handleSubmit={confirmDelete}
      />
    </div>
  );
};

const NoteCard = ({
  item,
  onPinChange,
  onEdit,
  onDelete,
  isPinning,
  isPinDisabled,
  isDeleteDisabled,
  isEditDisabled,
  canWriteCrm,
}: {
  item: SalesOpNote;
  onPinChange: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isPinning: boolean;
  isPinDisabled: boolean;
  isDeleteDisabled: boolean;
  isEditDisabled?: boolean;
  canWriteCrm: boolean;
}) => {
  const { authorName, createdAt, content, attachment, isPinned } = item;
  const timestamp = Date.parse(createdAt);

  return (
    <div className="bg-surface-defaultWhite rounded-12r p-16x gap-16x border-border-subtle flex flex-col border">
      <div className="gap-8x flex flex-col justify-between sm:flex-row sm:items-center">
        <div className="gap-16x flex items-center">
          <div
            className="bg-surface-subtle flex size-9 shrink-0 items-center justify-center rounded-full shadow-xs"
            aria-hidden
          >
            <span className="body-xs text-font-default">
              {authorName?.trim().charAt(0)}
            </span>
          </div>
          <div className="gap-4x flex flex-col">
            <span className="heading-6">{authorName || "—"}</span>
            {Number.isFinite(timestamp) && (
              <time
                dateTime={createdAt}
                className="body-base text-font-neutral"
              >
                {dateFormatter.format(timestamp)}
              </time>
            )}
          </div>
        </div>
        <Button
          iconLeft={<IconPin />}
          color={isPinned ? "primary" : "ghost"}
          planLocked={!canWriteCrm}
          planFeature="crm"
          isDisabled={canWriteCrm && isPinDisabled}
          isPending={isPinning}
          onPress={onPinChange}
        >
          {isPinned ? "سنجاق شده" : "سنجاق کردن"}
        </Button>
      </div>
      <p className="body-base wrap-anywhere whitespace-pre-wrap">{content}</p>
      <div className="gap-8x flex flex-col justify-between sm:flex-row sm:items-center">
        <div className="gap-8x flex min-w-0">
          <span className="body-base text-font-neutral shrink-0">
            پیوست‌ها:
          </span>
          {attachment ? (
            <a
              className="text-font-brand body-base min-w-0 truncate"
              href={attachment.url}
              target="_blank"
              rel="noreferrer"
              download={attachment.originalName}
              title={attachment.originalName}
              dir="auto"
            >
              {attachment.originalName}
            </a>
          ) : (
            <span className="text-font-brand body-base">بدون پیوست</span>
          )}
        </div>
        <div className="gap-8x flex shrink-0 flex-col sm:flex-row">
          <Button
            color="ghost"
            onPress={onEdit}
            planLocked={!canWriteCrm}
            planFeature="crm"
            isDisabled={canWriteCrm && Boolean(isEditDisabled)}
          >
            ویرایش
          </Button>
          <Button
            color="error"
            variant="outlined"
            onPress={onDelete}
            planLocked={!canWriteCrm}
            planFeature="crm"
            isDisabled={canWriteCrm && isDeleteDisabled}
          >
            حذف
          </Button>
        </div>
      </div>
    </div>
  );
};

const AttachmentCard = ({
  attachment,
  fileName,
  authorName,
  onDelete,
  isDeleteDisabled,
  canWriteCrm,
}: {
  attachment: ActionAttachment;
  fileName?: string | null;
  authorName?: string | null;
  onDelete: () => void;
  isDeleteDisabled: boolean;
  canWriteCrm: boolean;
}) => {
  const { originalName, size, url } = attachment;
  const title = fileName?.trim() || originalName;
  const [isDownloading, setIsDownloading] = useState(false);
  const extensionIndex = originalName.lastIndexOf(".");
  const extension =
    extensionIndex > 0 ? originalName.slice(extensionIndex + 1) : "";
  const fileDetails = [formatFileSize(size), authorName]
    .filter(Boolean)
    .join(" · ");

  const download = async () => {
    if (!/^https?:\/\//i.test(url)) return;
    setIsDownloading(true);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(String(response.status));
      saveBlob(await response.blob(), originalName);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="rounded-12r bg-surface-defaultWhite border-border-subtle p-16x gap-16x flex flex-col border sm:flex-row sm:items-center">
      <div className="gap-16x flex min-w-0 grow items-center">
        <div className="rounded-8r bg-surface-subtle flex size-12 shrink-0 items-center justify-center">
          <span className="body-xs text-font-default truncate" dir="ltr">
            {extension}
          </span>
        </div>
        <div className="gap-4x flex min-w-0 flex-col">
          <span className="heading-6 truncate" title={title} dir="auto">
            {title}
          </span>
          <span
            className="body-base text-font-neutral truncate"
            title={fileDetails}
          >
            {fileDetails}
          </span>
        </div>
      </div>
      <div className="gap-8x flex shrink-0">
        <Button
          iconLeft={<IconDownload width={20} height={20} />}
          onPress={download}
          isPending={isDownloading}
        >
          دانلود
        </Button>
        <Button
          color="error"
          variant="outlined"
          onPress={onDelete}
          planLocked={!canWriteCrm}
          planFeature="crm"
          isDisabled={canWriteCrm && isDeleteDisabled}
        >
          حذف
        </Button>
      </div>
    </div>
  );
};

export default NotesAttachmentsWrapper;
