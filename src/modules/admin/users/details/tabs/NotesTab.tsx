"use client";

import type { AdminUserNote } from "@/modules/admin/users/details/userDetails.types";
import { useListContainer } from "st/components/ListContainer";
import LoadingSpinner from "st/components/LoadingSpinner";
import EmptyStateDefault from "st/components/Table/EmptyStateDefault";
import { toJalali } from "st/utils/utils";

const NotesTab = () => {
  const { data, isLoading } = useListContainer();
  const notes = (data?.data?.items ?? []) as AdminUserNote[];

  if (isLoading) return <LoadingSpinner />;

  if (notes.length === 0) {
    return (
      <EmptyStateDefault
        title="یادداشتی ثبت نشده است"
        description="یادداشت‌های مربوط به این کاربر اینجا نمایش داده می‌شوند."
        appearance="outline"
      />
    );
  }

  return (
    <div className="gap-12x flex flex-col">
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} />
      ))}
    </div>
  );
};

export default NotesTab;

const NoteCard = ({ note }: { note: AdminUserNote }) => {
  return (
    <div className="gap-16x p-16x bg-surface-default border-border-subtle rounded-12r flex flex-col border">
      <div className="gap-8x flex flex-col">
        <h6 className="heading-b6 text-font-default">{note.title}</h6>
        <p className="body-base text-font-default">{note.body}</p>
      </div>
      <div className="gap-16x flex flex-row items-center">
        <span className="body-base text-font-neutral">{note.authorName}</span>
        <span className="body-base text-font-neutral">
          {`تاریخ ثبت: ${toJalali(note.createdAt)}`}
        </span>
      </div>
    </div>
  );
};
