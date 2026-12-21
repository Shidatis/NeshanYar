import Badge from "st/components/Badge";
import {
  SMS_CAMPAIGN_STATUS_COLORS,
  type SmsCampaign,
} from "./smsCampaign.types";

type Props = Pick<SmsCampaign, "status" | "statusLabel"> & {
  variant?: "outlined" | "filled";
  size?: "sm" | "md";
  className?: string;
};

/** Backend `statusLabel`, coloured by `status` */
const SmsCampaignStatusBadge = ({
  status,
  statusLabel,
  variant = "filled",
  size = "sm",
  className,
}: Props) => (
  <Badge
    variant={variant}
    size={size}
    color={SMS_CAMPAIGN_STATUS_COLORS[status] ?? "neutral"}
    className={className}
  >
    {statusLabel}
  </Badge>
);

export default SmsCampaignStatusBadge;
