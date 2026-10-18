import { IconCheck } from "icons";
import { ResultMessage } from "@/components/ResultMessage";
import { SEND_CHANNEL_LABELS } from "../followUpModal.constants";
import type { ProformaSendChannel } from "../followUpModal.types";

type Props = {
  customerName: string;
  channel: ProformaSendChannel;
  onClose: () => void;
};

/** پیام موفقیت ارسال پیش‌فاکتور */
const SendSuccessStep = ({ customerName, channel, onClose }: Props) => (
  <ResultMessage
    icon={<IconCheck width={24} height={24} />}
    title={`ارسال پیش‌فاکتور به ${customerName} با موفقیت انجام شد`}
    onClose={onClose}
  >
    <p className="body-base text-font-default">
      پیش‌فاکتور از طریق {SEND_CHANNEL_LABELS[channel]} برای کاربر ارسال شد.
    </p>
  </ResultMessage>
);

export default SendSuccessStep;
