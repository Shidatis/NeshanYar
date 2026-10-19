import Badge from "st/components/Badge";
import { TICKET_STATUS_META, type TicketStatus } from "./ticket.types";

type Props = {
  status: TicketStatus;
  variant?: "outlined" | "filled";
  size?: "sm" | "md";
  className?: string;
};

const TicketStatusBadge = ({
  status,
  variant = "filled",
  size = "sm",
  className,
}: Props) => {
  const { label, color } = TICKET_STATUS_META[status];
  return (
    <Badge variant={variant} size={size} color={color} className={className}>
      {label}
    </Badge>
  );
};

export default TicketStatusBadge;
