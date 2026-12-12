"use client";

import { IconAdd, IconFolderOpen } from "icons";
import Button from "st/components/Button";
import { ListContent } from "st/components/ListContainer";
import { ConfirmationModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import MediaCard from "./MediaCard";
import MediaFilters from "./MediaFilters";
import MediaFormModal from "./MediaFormModal";
import MediaKpis from "./MediaKpis";
import {
  formatMediaBytes,
  formatMediaDate,
  mediaAltText,
} from "./media.format";
import type { MediaFormValues, MediaItem, MediaListItem } from "./media.types";

const toMediaItem = (item: MediaListItem): MediaItem => ({
  id: item.id,
  title: item.title,
  description: "",
  type: item.type,
  typeLabel: item.typeLabel,
  category: item.category,
  categoryLabel: item.categoryLabel,
  page: item.displayPage,
  pageLabel: item.displayPageLabel,
  date: formatMediaDate(item.createdAt),
  fileSize: formatMediaBytes(item.size),
  fileName: item.originalName,
  imageSrc: item.url,
  link: item.url,
});

const MediaCenter = () => {
  const { showToast } = useToast();
  const formRef = useModalRef();
  const deleteRef = useModalRef();

  const { mutate: deleteMedia, isPending: isDeleting } = useApiMutation({
    url: "",
    method: "DELETE",
    invalidateQueries: [GetApi.media.key, GetApi.mediaSummary.key],
    onSuccess: () => {
      deleteRef.current.close();
      showToast({ content: "رسانه حذف شد", type: "success" });
    },
  });

  const openCreate = () => formRef.current.open({ mode: "create" });
  const openEdit = (item: MediaListItem) =>
    formRef.current.open({ mode: "edit", item: toMediaItem(item) });
  const openDelete = (id: string) => deleteRef.current.open(id);

  const handleSubmit = (values: MediaFormValues, editingId?: string) => {
    if (editingId) {
      showToast({
        content: "ذخیره ویرایش بعد از آماده‌شدن DTO فرم وصل می‌شود",
        type: "info",
      });
      return;
    }
    void values;
    showToast({
      content: "افزودن رسانه بعد از آماده‌شدن DTO فرم وصل می‌شود",
      type: "info",
    });
  };

  const handleDelete = () => {
    const id = deleteRef.current.payload as string | undefined;
    if (!id) return;
    deleteMedia(undefined, SendApi.editAndDeleteMedia(id));
  };

  return (
    <>
      <div className="gap-8x p-16x bg-surface-defaultWhite sticky top-0 z-50 flex shadow sm:hidden">
        <Button
          iconLeft={<IconAdd />}
          className="w-full"
          onPress={openCreate}
        >
          افزودن رسانه
        </Button>
      </div>

      <div className="gap-16x p-16x grid min-w-0 md:p-0">
        <div className="gap-16x flex flex-col justify-between lg:flex-row xl:items-center">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <IconFolderOpen />
              <h5 className="heading-b5">مدیریت رسانه</h5>
            </div>
            <p className="body-base text-font-neutral">
              تصاویر و ویدیوهای سایت را مدیریت کنید.
            </p>
          </div>
          <Button
            iconLeft={<IconAdd className="shrink-0" />}
            className="hidden sm:block"
            onPress={openCreate}
          >
            افزودن رسانه
          </Button>
        </div>

        <MediaKpis />
        <MediaFilters />

        <ListContent<MediaListItem>
          dataKey="data.items"
          totalItemsKey="data.total"
          renderEmptyState={() => (
            <div className="border-border-subtle bg-surface-defaultWhite rounded-12r p-32x flex flex-col items-center border border-dashed text-center">
              <h6 className="heading-b6 text-font-default">رسانه‌ای پیدا نشد</h6>
              <p className="body-base text-font-neutral mt-8x">
                فیلترها را تغییر دهید یا رسانه جدیدی اضافه کنید.
              </p>
              <Button
                className="mt-16x"
                iconLeft={<IconAdd />}
                onPress={openCreate}
              >
                افزودن رسانه
              </Button>
            </div>
          )}
        >
          {(items) => (
            <div className="gap-16x grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <MediaCard
                  key={item.id}
                  className="max-w-none"
                  title={item.title}
                  imageSrc={item.url}
                  imageAlt={mediaAltText(item.altText, item.title)}
                  mediaType={item.type}
                  typeLabel={item.typeLabel}
                  date={formatMediaDate(item.createdAt)}
                  fileSize={formatMediaBytes(item.size)}
                  fileName={item.originalName}
                  pageLabel={item.displayPageLabel}
                  categoryLabel={item.categoryLabel}
                  link={item.url}
                  onEdit={() => openEdit(item)}
                  onDelete={() => openDelete(item.id)}
                />
              ))}
            </div>
          )}
        </ListContent>
      </div>

      <MediaFormModal ref={formRef} onSubmit={handleSubmit} />
      <ConfirmationModal
        ref={deleteRef}
        title="حذف رسانه"
        description="آیا از حذف این رسانه مطمئن هستید؟"
        confirmButtonText="حذف رسانه"
        isSubmiting={isDeleting}
        handleSubmit={handleDelete}
      />
    </>
  );
};

export default MediaCenter;
