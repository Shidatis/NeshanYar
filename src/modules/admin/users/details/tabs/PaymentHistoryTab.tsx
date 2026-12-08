import type { AdminUserWorkspaceTransaction } from "@/modules/admin/users/details/userDetails.types";
import Badge from "st/components/Badge";
import LoadingSpinner from "st/components/LoadingSpinner";
import EmptyStateDefault from "st/components/Table/EmptyStateDefault";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";

// type Props = {
//   items?: AdminUserWorkspaceTransaction[];
//   isLoading?: boolean;
// };

// const transactionStatusLabel = (status?: string | null) => {
//   if (status === "paid") return "پرداخت‌شده";
//   return status || "—";
// };

const PaymentHistoryTab = () => {
  const columns = [
    {
      header: "تاریخ",
      accessorKey: "createdAt",
      cell: ({ row }) => {
        return <span>{toJalali(row.original.createdAt)}</span>;
      },
    },
  ];
  // if (isLoading) return <LoadingSpinner />;

  // if (items.length === 0) {
  //   return (
  //     <EmptyStateDefault
  //       title="تراکنشی ثبت نشده است"
  //       description="با تمدید اشتراک، تراکنش‌های این میزکار اینجا نمایش داده می‌شوند."
  //       appearance="outline"
  //     />
  //   );
  // }

  return <div className="gap-12x flex flex-col"></div>;
};

export default PaymentHistoryTab;
