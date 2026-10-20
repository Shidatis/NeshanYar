import Badge from "st/components/Badge";
import { PROFORMA_STATUS_COLORS, type ProformaStatus } from "./proforma.types";

type Props = {
  status: ProformaStatus;
  label: string;
  variant?: "outlined" | "filled";
  size?: "sm" | "md";
  className?: string;
};

const ProformaStatusBadge = ({
  status,
  label,
  variant = "filled",
  size = "sm",
  className,
}: Props) => (
  <Badge
    variant={variant}
    size={size}
    color={PROFORMA_STATUS_COLORS[status]}
    className={className}
  >
    {label}
  </Badge>
);

export default ProformaStatusBadge;
