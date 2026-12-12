import Badge from "st/components/Badge";
import {
  FINANCIAL_TRANSACTION_STATUS_COLORS,
  type FinancialTransaction,
} from "./financialTransactions.types";

type Props = Pick<FinancialTransaction, "status" | "statusLabel"> & {
  variant?: "outlined" | "filled";
  size?: "sm" | "md";
  className?: string;
};

/** Backend `statusLabel`, coloured by `status`. */
const FinancialTransactionStatusBadge = ({
  status,
  statusLabel,
  variant = "filled",
  size = "sm",
  className,
}: Props) => (
  <Badge
    variant={variant}
    size={size}
    color={FINANCIAL_TRANSACTION_STATUS_COLORS[status]}
    className={className}
  >
    {statusLabel}
  </Badge>
);

export default FinancialTransactionStatusBadge;
