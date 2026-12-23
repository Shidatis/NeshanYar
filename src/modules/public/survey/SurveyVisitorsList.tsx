"use client";

import PhoneLink from "@/components/PhoneLink";
import TableMenuAction from "@/components/TableMenuAction";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";
import SurveyVisitorDetailModal from "./SurveyVisitorDetailModal";
import { displayVisitorValue, type SurveyVisitorItem } from "./visitors.types";

const SurveyVisitorsList = () => {
  const detailRef = useModalRef();

  const openDetail = (row: SurveyVisitorItem) => {
    detailRef.current.open(row);
  };

  const callVisitor = (phone: string) => {
    if (!phone) return;
    window.location.assign(`tel:${phone}`);
  };

  const rowActions = (row: SurveyVisitorItem) => [
    {
      id: "detail",
      label: "مشاهده جزئیات",
      onAction: () => openDetail(row),
    },
    {
      id: "call",
      label: "تماس با بازدیدکننده",
      onAction: () => callVisitor(row.phone),
    },
  ];

  const mobileCard: MobileCardConfig<SurveyVisitorItem> = {
    title: { field: "fullName" },
    subtitle: {
      field: "phone",
      label: "تلفن",
      render: ({ rowData }) => <PhoneLink phone={rowData.phone} />,
    },
    summary: [
      {
        field: "companyName",
        label: "نام شرکت",
        render: ({ rowData }) => displayVisitorValue(rowData.companyName),
      },
      {
        field: "city",
        label: "شهرستان",
        render: ({ rowData }) => displayVisitorValue(rowData.city),
      },
      {
        field: "activityField",
        label: "زمینه فعالیت",
        cols: 2,
        render: ({ rowData }) => displayVisitorValue(rowData.activityField),
      },
      {
        field: "createdAt",
        label: "زمان ثبت",
        cols: 2,
        hasDateFormatter: true,
        hasTime: true,
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <Button
          color="ghost"
          variant="outlined"
          onPress={() => openDetail(rowData)}
        >
          مشاهده جزئیات
        </Button>
        <Button variant="outlined" onPress={() => callVisitor(rowData.phone)}>
          تماس با بازدیدکننده
        </Button>
      </div>
    ),
  };

  const columns: Column<SurveyVisitorItem>[] = [
    {
      field: "fullName",
      title: "نام و نام خانوادگی",
      render: ({ value }) => (
        <span className="text-font-brand body-base">{value || "—"}</span>
      ),
    },
    {
      field: "phone",
      title: "تلفن",
      render: ({ rowData }) => <PhoneLink phone={rowData.phone} />,
    },
    {
      field: "companyName",
      title: "نام شرکت",
      render: ({ rowData }) => displayVisitorValue(rowData.companyName),
    },
    {
      field: "city",
      title: "شهرستان",
      render: ({ rowData }) => displayVisitorValue(rowData.city),
    },
    {
      field: "activityField",
      title: "زمینه فعالیت",
      hasTruncate: true,
      render: ({ rowData }) => displayVisitorValue(rowData.activityField),
    },
    {
      field: "createdAt",
      title: "زمان ثبت",
      hasDateFormatter: true,
      hasTime: true,
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <TableMenuAction
          items={rowActions(rowData)}
          ariaLabel="عملیات بازدیدکننده"
        />
      ),
    },
  ];

  return (
    <>
      <TableResponsive
        columns={columns}
        mobile={mobileCard}
        datakey="data.items"
        totalItemsKey="data.total"
        onRowClick={openDetail}
        emptyState={{ title: "بازدیدکننده‌ای یافت نشد" }}
      />
      <SurveyVisitorDetailModal ref={detailRef} />
    </>
  );
};

export default SurveyVisitorsList;
