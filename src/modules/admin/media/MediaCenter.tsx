"use client";

import { IconAdd, IconFolderOpen } from "icons";
import { useMemo, useState } from "react";
import Button from "st/components/Button";
import { ConfirmationModal } from "st/components/Modal";
import { useModalRef } from "st/hooks/ModalRef";
import { useToast } from "st/hooks/useToast";
import MediaCard from "./MediaCard";
import MediaFilters, { type MediaFilterState } from "./MediaFilters";
import MediaFormModal, { buildMediaItemFromForm } from "./MediaFormModal";
import MediaKpis from "./MediaKpis";
import { INITIAL_MEDIA_ITEMS } from "./media.static";
import type { MediaFormValues, MediaItem } from "./media.types";

const PAGE_SIZE = 6;

const defaultFilters = (): MediaFilterState => ({
  search: "",
  category: "all",
  page: "all",
  sort: "newest",
});

const MediaCenter = () => {
  const { showToast } = useToast();
  const formRef = useModalRef();
  const deleteRef = useModalRef();
  const [items, setItems] = useState<MediaItem[]>(INITIAL_MEDIA_ITEMS);
  const [filters, setFilters] = useState<MediaFilterState>(defaultFilters);
  const [page, setPage] = useState(1);

  const filteredItems = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const next = items.filter((item) => {
      if (filters.category !== "all" && item.category !== filters.category) {
        return false;
      }
      if (filters.page !== "all" && item.page !== filters.page) {
        return false;
      }
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.fileName.toLowerCase().includes(query)
      );
    });

    next.sort((a, b) => {
      const byDate = a.date.localeCompare(b.date);
      return filters.sort === "oldest" ? byDate : -byDate;
    });

    return next;
  }, [filters, items]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const openCreate = () => formRef.current.open({ mode: "create" });
  const openEdit = (item: MediaItem) =>
    formRef.current.open({ mode: "edit", item });
  const openDelete = (id: string) => deleteRef.current.open(id);

  const handleFiltersChange = (next: MediaFilterState) => {
    setFilters(next);
    setPage(1);
  };

  const handleSubmit = (values: MediaFormValues, editingId?: string) => {
    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? buildMediaItemFromForm(values, editingId, item)
            : item,
        ),
      );
      showToast({ content: "رسانه به‌صورت موقت ویرایش شد", type: "success" });
      return;
    }

    const id = `media-${String(Date.now())}`;
    setItems((prev) => [buildMediaItemFromForm(values, id), ...prev]);
    setPage(1);
    showToast({ content: "رسانه به‌صورت موقت اضافه شد", type: "success" });
  };

  const handleDelete = () => {
    const id = deleteRef.current.payload as string | undefined;
    if (!id) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
    deleteRef.current.close();
    showToast({ content: "رسانه به‌صورت موقت حذف شد", type: "success" });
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
              تصاویر، ویدیوها و اسناد سایت را مدیریت کنید. فعلاً داده استاتیک است
              تا API آماده شود.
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

        <MediaKpis items={items} />
        <MediaFilters value={filters} onChange={handleFiltersChange} />

        {pageItems.length > 0 ? (
          <div className="gap-16x grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
            {pageItems.map((item) => (
              <MediaCard
                key={item.id}
                className="max-w-none"
                title={item.title}
                imageSrc={item.imageSrc}
                typeLabel={item.typeLabel}
                date={item.date}
                fileSize={item.fileSize}
                fileName={item.fileName}
                pageLabel={item.pageLabel}
                categoryLabel={item.categoryLabel}
                link={item.link}
                onEdit={() => openEdit(item)}
                onDelete={() => openDelete(item.id)}
              />
            ))}
          </div>
        ) : (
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

        {filteredItems.length > PAGE_SIZE ? (
          <div className="gap-8x flex flex-wrap items-center justify-center">
            <Button
              color="ghost"
              variant="outlined"
              isDisabled={currentPage <= 1}
              onPress={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              قبلی
            </Button>
            <span className="body-base text-font-neutral">
              صفحه {String(currentPage)} از {String(totalPages)}
            </span>
            <Button
              color="ghost"
              variant="outlined"
              isDisabled={currentPage >= totalPages}
              onPress={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            >
              بعدی
            </Button>
          </div>
        ) : null}
      </div>

      <MediaFormModal ref={formRef} onSubmit={handleSubmit} />
      <ConfirmationModal
        ref={deleteRef}
        title="حذف رسانه"
        description="در صورت تایید، این رسانه از لیست استاتیک حذف می‌شود. با آمدن API این عمل به سرور متصل خواهد شد."
        confirmButtonText="حذف رسانه"
        handleSubmit={handleDelete}
      />
    </>
  );
};

export default MediaCenter;
