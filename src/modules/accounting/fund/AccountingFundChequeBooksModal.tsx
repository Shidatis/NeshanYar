"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { IconTrashBin } from "icons";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, { type ComboOption } from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import {
  ConfirmationModal,
  ConfirmationModalRef,
  ResponsiveModal,
} from "st/components/Modal";
import Spinner from "st/components/Spinner";
import {
  TableResponsiveOffline,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController, useModalRef } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import type {
  AccountingChequeBook,
  CreateChequeBookBody,
} from "./cheques.types";
import AccountingFundChequeBookLeavesModal from "./AccountingFundChequeBookLeavesModal";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

type FormValues = {
  treasuryAccount: ComboOption | null;
  title: string;
  firstLeafNumber: string;
  lastLeafNumber: string;
};

const EMPTY_VALUES: FormValues = {
  treasuryAccount: null,
  title: "",
  firstLeafNumber: "",
  lastLeafNumber: "",
};

type BooksResponse =
  | AccountingChequeBook[]
  | {
      items?: AccountingChequeBook[];
      data?:
        | AccountingChequeBook[]
        | { items?: AccountingChequeBook[] };
    };

const unwrapBooks = (response?: BooksResponse | null): AccountingChequeBook[] => {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.data)) return response.data;
  if (response.data && Array.isArray(response.data.items)) {
    return response.data.items;
  }
  return [];
};

const accountLabel = (book: AccountingChequeBook) =>
  book.treasuryAccountName?.trim() ||
  book.accountName?.trim() ||
  "—";

const leafRange = (book: AccountingChequeBook) => {
  const first = book.firstLeafNumber?.trim();
  const last = book.lastLeafNumber?.trim();
  if (!first && !last) return "—";
  return `${first || "—"} - ${last || "—"}`;
};

const formatCount = (value?: number | null) =>
  value == null ? "—" : String(value);

export default function AccountingFundChequeBooksModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const canWrite = useAccountingWrite();
  const leavesRef = useModalRef();
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [bookToDelete, setBookToDelete] = useState<AccountingChequeBook | null>(
    null,
  );

  const { isOpen, close } = useModalController({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => {
      methods.reset(EMPTY_VALUES);
      setBookToDelete(null);
    },
  });

  const {
    data: booksResponse,
    isLoading,
    isError,
    refetch,
  } = useApiQuery<BooksResponse>({
    url: GetApi.accountingChequeBooks.url,
    queryKey: GetApi.accountingChequeBooks.key,
    queryOptions: { enabled: isOpen },
  });

  const books = unwrapBooks(booksResponse);

  const { mutate: createBook, isPending: isCreating } = useApiMutation({
    url: SendApi.createAccountingChequeBook,
    method: "POST",
    successMessage: "دسته‌چک با موفقیت ثبت شد",
    invalidateQueries: [GetApi.accountingChequeBooks.key],
    onSuccess: () => {
      methods.reset(EMPTY_VALUES);
    },
  });

  const { mutate: deleteBook, isPending: isDeleting } = useApiMutation({
    url: SendApi.deleteAccountingChequeBook(""),
    method: "DELETE",
    successMessage: "دسته‌چک با موفقیت حذف شد",
    invalidateQueries: [GetApi.accountingChequeBooks.key],
    onSuccess: () => {
      setBookToDelete(null);
      deleteRef.current?.close();
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleCreate = (values: FormValues) => {
    if (!values.treasuryAccount?.id) return;

    const body: CreateChequeBookBody = {
      treasuryAccountId: String(values.treasuryAccount.id),
      title: values.title.trim(),
      firstLeafNumber: values.firstLeafNumber.trim(),
      lastLeafNumber: values.lastLeafNumber.trim(),
    };

    createBook(body);
  };

  const openLeaves = (book: AccountingChequeBook) =>
    leavesRef.current.open(book);

  const openDelete = (book: AccountingChequeBook) => {
    setBookToDelete(book);
    deleteRef.current?.open();
  };

  const confirmDelete = () => {
    if (!bookToDelete) return;
    deleteBook(undefined, SendApi.deleteAccountingChequeBook(bookToDelete.id));
  };

  const columns: Column<AccountingChequeBook>[] = [
    {
      field: "title",
      title: "عنوان",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.title?.trim() || "—"}</span>
      ),
    },
    {
      field: "accountName",
      title: "حساب",
      render: ({ rowData }) => (
        <span className="text-font-brand">{accountLabel(rowData)}</span>
      ),
    },
    {
      field: "firstLeafNumber",
      title: "بازه برگ‌ها",
      render: ({ rowData }) => (
        <span className="text-font-brand">{leafRange(rowData)}</span>
      ),
    },
    {
      field: "total",
      title: "کل",
      render: ({ rowData }) => (
        <span className="text-font-brand">{formatCount(rowData.total)}</span>
      ),
    },
    {
      field: "used",
      title: "استفاده‌شده",
      render: ({ rowData }) => (
        <span className="text-font-brand">{formatCount(rowData.used)}</span>
      ),
    },
    {
      field: "remaining",
      title: "باقی‌مانده",
      render: ({ rowData }) => (
        <span className="text-font-brand">{formatCount(rowData.remaining)}</span>
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 220,
      hasFullSize: true,
      render: ({ rowData }) => (
        <div className="gap-8x flex items-center">
          <Button
            color="ghost"
            variant="outlined"
            onPress={() => openLeaves(rowData)}
          >
            نمایش برگه‌ها
          </Button>
          <Button
            color="error"
            aria-label="حذف دسته‌چک"
            iconLeft={<IconTrashBin />}
            onPress={() => openDelete(rowData)}
            planLocked={!canWrite} planFeature="accounting"
          />
        </div>
      ),
    },
  ];

  const mobile: MobileCardConfig<AccountingChequeBook> = {
    title: {
      field: "title",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          عنوان: {rowData.title?.trim() || "—"}
        </span>
      ),
    },
    subtitle: {
      field: "accountName",
      render: ({ rowData }) => `حساب: ${accountLabel(rowData)}`,
    },
    summary: [
      {
        label: "بازه برگ‌ها",
        field: "firstLeafNumber",
        render: ({ rowData }) => leafRange(rowData),
      },
      {
        label: "کل",
        field: "total",
        render: ({ rowData }) => formatCount(rowData.total),
      },
      {
        label: "استفاده‌شده",
        field: "used",
        render: ({ rowData }) => formatCount(rowData.used),
      },
      {
        label: "باقی‌مانده",
        field: "remaining",
        render: ({ rowData }) => formatCount(rowData.remaining),
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex w-full flex-col">
        <Button
          color="ghost"
          variant="outlined"
          className="w-full"
          onPress={() => openLeaves(rowData)}
        >
          نمایش برگه
        </Button>
        <Button
          color="error"
          variant="outlined"
          className="w-full"
          iconLeft={<IconTrashBin />}
          onPress={() => openDelete(rowData)}
          planLocked={!canWrite} planFeature="accounting"
        >
          حذف دسته‌چک
        </Button>
      </div>
    ),
  };

  return (
    <>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        modalClassName="max-w-[960px]"
        modalName="accounting-fund-cheque-books"
      >
        <div className="gap-24x flex flex-col">
          <ModalHeader
            title="مدیریت دسته‌چک‌ها و وضعیت برگه‌ها"
            description="دسته‌چک‌ها و وضعیت برگه‌های دسته‌چک را مشاهده و مدیریت کنید"
            onOpenChange={handleOpenChange}
          />

          <div className="bg-surface-default rounded-8r gap-16x p-16x flex flex-col">
            <p className="heading-b6 text-font-default">
              دسته‌چک جدید را وارد کنید
            </p>
            <div className="border-border-subtle border-t border-dashed" />
            <RForm
              methods={methods}
              onSubmit={handleCreate}
              className="gap-16x flex flex-col"
            >
              <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_auto] lg:items-end">
                <ComboboxData
                  url={GetApi.accountingFundAccounts.url}
                  queryKey={[
                    ...GetApi.accountingFundAccounts.key,
                    "cheque-book",
                  ]}
                  datakey="data.items"
                  id="id"
                  label="name"
                  hasPagination
                >
                  <RField
                    name="treasuryAccount"
                    label="حساب بانکی"
                    Component={Combobox}
                    placeholder="حساب بانک"
                    canSearch
                    portal
                    validate={validators.required}
                  />
                </ComboboxData>
                <RField
                  name="title"
                  label="عنوان دسته‌چک"
                  placeholder="مثال: بانک سامان"
                  Component={TextInput}
                  validate={validators.required}
                />
                <RField
                  name="firstLeafNumber"
                  label="شماره اولین برگ"
                  placeholder="مثال: 01"
                  Component={TextInput}
                  number
                  hasSeparator={false}
                  validate={validators.required}
                />
                <RField
                  name="lastLeafNumber"
                  label="شماره آخرین برگ"
                  placeholder="مثال: 100"
                  Component={TextInput}
                  number
                  hasSeparator={false}
                  validate={validators.required}
                />
                <Button
                  type="submit"
                  className="w-full lg:w-auto"
                  isPending={isCreating}
                  planLocked={!canWrite} planFeature="accounting"
                >
                  ثبت دسته‌چک
                </Button>
              </div>
            </RForm>
          </div>

          {isLoading ? (
            <div className="py-48x flex items-center justify-center">
              <Spinner />
            </div>
          ) : isError ? (
            <div className="gap-8x flex flex-col">
              <p role="alert">خطا در دریافت دسته‌چک‌ها.</p>
              <Button onPress={() => refetch()}>تلاش مجدد</Button>
            </div>
          ) : (
            <TableResponsiveOffline
              columns={columns}
              data={books}
              mobile={mobile}
              rowKey="id"
              variant="primary"
              className="min-w-0"
              emptyState={{ title: "هنوز دسته‌چکی ثبت نشده است" }}
            />
          )}

          <div className="pt-12x border-border-subtle border-t border-dashed">
            <Button color="ghost" className="w-full sm:w-auto" onPress={close}>
              بازگشت
            </Button>
          </div>
        </div>
      </ResponsiveModal>

      <AccountingFundChequeBookLeavesModal ref={leavesRef} />
      <ConfirmationModal
        ref={deleteRef}
        title={`شما در حال حذف «${bookToDelete?.title?.trim() || "دسته‌چک"}» هستید.`}
        description="در صورت تایید، این دسته‌چک حذف می‌شود و قابل بازگشت نیست."
        confirmButtonText="تایید حذف"
        isSubmiting={isDeleting}
        handleSubmit={confirmDelete}
      />
    </>
  );
}
