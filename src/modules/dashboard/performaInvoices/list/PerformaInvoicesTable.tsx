import PhoneLink from "@/components/PhoneLink";
import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import { useRouter } from "next/navigation";
import { ActionMenuItem } from "st/components/ActionMenu";
import Button from "st/components/Button";
import {
  Column,
  MobileCardConfig,
  TableResponsive,
} from "st/components/Table";
import { AllTab } from "st/constants/tabular";

const PerformaInvoicesTable = () => {
  const router = useRouter();

  const detailLink = (id: string | number) => {
    const link = AllTab.performaInvoiceDetail.link;
    return typeof link === "function"
      ? link(id)
      : `/dashboard/performa-invoices/${id}`;
  };

  const editLink = (id: string | number) =>
    `${AllTab.performaInvoicesForm.link}?id=${encodeURIComponent(String(id))}`;

  const rowActions = (row: { id?: string | number; code?: string }) => {
    const id = row.id ?? row.code ?? "";
    const actions: ActionMenuItem[] = [
      {
        id: "view",
        label: "مشاهده پیش‌فاکتور",
        onAction: () => id && router.push(detailLink(id)),
      },
      {
        id: "edit",
        label: "ویرایش پیش‌فاکتور",
        onAction: () => id && router.push(editLink(id)),
      },
      {
        id: "send",
        label: "ارسال برای مشتری",
      },
      {
        id: "delete",
        label: "حذف پیش‌فاکتور",
        tone: "danger",
        icon: IconTrashBin,
      },
    ];
    return actions;
  };

  const columns: Column<any>[] = [
    {
      field: "code",
      title: "کد پیش‌فاکتور",
    },
    {
      field: "customer",
      title: "مشتری",
    },
    {
      field: "saleOp",
      title: "فرصت فروش",
    },
    {
      field: "amount",
      title: "مبلغ نهایی",
    },
    {
      field: "status",
      title: "وضعیت",
    },
    {
      field: "credit",
      title: "اعتبار پیش‌فاکتور",
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <TableMenuAction
          ariaLabel="performa-invoice-action"
          items={rowActions(rowData)}
        />
      ),
      width: 100,
    },
  ];

  const mobile: MobileCardConfig<any> = {
    badge: (row) => row.status,
    title: { field: "customer" },
    subtitle: { label: "شماره تماس", field: "phone",
      render: ({ rowData }) => <PhoneLink phone={rowData.phone} /> },
    summary: [
      { label: "کد پیش‌فاکتور", field: "code" },
      { label: "فرصت فروش", field: "saleOp" },
      { type: "divider" },
      { label: "مبلغ نهایی", field: "amount", hasSeparator: true },
      { label: "اعتبار پیش‌فاکتور", field: "credit", hasDateFormatter: true },
    ],
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        {rowActions(rowData).map((action) => (
          <Button
            key={action.id}
            variant="outlined"
            color={action.tone === "danger" ? "error" : "ghost"}
            onPress={() => action.onAction?.()}
          >
            {action.label}
          </Button>
        ))}
      </div>
    ),
  };

  return (
    <div className="px-16x">
      <TableResponsive columns={columns} mobile={mobile} />
    </div>
  );
};

export default PerformaInvoicesTable;
