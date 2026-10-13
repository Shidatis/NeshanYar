import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import { ActionMenuItem } from "st/components/ActionMenu";
import Button from "st/components/Button";
import {
  Column,
  MobileCardConfig,
  TableResponsive,
} from "st/components/Table";

const PerformaInvoicesTable = () => {
  const actions: ActionMenuItem[] = [
    {
      id: "view",
      label: "مشاهده پیش‌فاکتور",
    },
    {
      id: "edit",
      label: "ویرایش پیش‌فاکتور",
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
        <TableMenuAction ariaLabel="performa-invoice-action" items={actions} />
      ),
      width: 100,
    },
  ];

  const mobile: MobileCardConfig<any> = {
    badge: (row) => row.status,
    title: { field: "customer" },
    subtitle: { label: "شماره تماس", field: "phone" },
    summary: [
      { label: "کد پیش‌فاکتور", field: "code" },
      { label: "فرصت فروش", field: "saleOp" },
      { type: "divider" },
      { label: "مبلغ نهایی", field: "amount", hasSeparator: true },
      { label: "اعتبار پیش‌فاکتور", field: "credit", hasDateFormatter: true },
    ],
    footer: () => (
      <div className="gap-4x flex flex-col">
        {actions.map((action) => (
          <Button
            key={action.id}
            variant="outlined"
            color={action.tone === "danger" ? "error" : "ghost"}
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
