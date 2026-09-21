"use client";
import Button from "st/components/Button";
import { timeDifference } from "st/utils/parser";
import { formatCompactPrice } from "st/utils/unitDisplay";
import { cn, toPersianDateTitle } from "st/utils/utils";

interface RecieptChooseBoxProps {
    InvoiceCode: string;
    priceNumber: number;
    createdAt: string;
    expirationDate: string;
    selected: boolean;
    onSelect: () => void;
    onView:()=>void;
    onInvoiceSend:()=>void;
}

const RecieptChooseBox = ({ InvoiceCode, priceNumber, createdAt, expirationDate, selected, onSelect, onView, onInvoiceSend }: RecieptChooseBoxProps) => {
    return (
        <div className={cn("p-12x rounded-10r border text-font-default cursor-pointer transition-all duration-400 ease-in-out flex flex-col gap-24x w-fit",
            selected
                ? "border-border-brand bg-surface-brandSubtle"
                : "border-border-subtle hover:border-border-brandSubtle",
        )}
        onClick={onSelect}
        >
            <div className="flex flex-col gap-8x">
                <h6 className="heading-b6 text-font-default">
                    پیش فاکتور <span>#{InvoiceCode}</span>
                </h6>
                <div className="flex flex-row items-center gap-8x text-font-brand whitespace-nowrap">
                    <p className="body-base">
                        {formatCompactPrice(priceNumber,false)} میلیون تومان
                    </p>
                    <div className="w-2 h-2 rounded-full bg-primary-500" />
                    <p className="body-base">
                        ایجاد شده: <span>{timeDifference(createdAt)}</span>
                    </p>
                    <div className="w-2 h-2 rounded-full bg-primary-500" />
                    <p className="body-base">
                        معتبر تا <span>{toPersianDateTitle(expirationDate,false)}</span>
                    </p>
                </div>
            </div>
            <div className="flex flex-row items-center gap-8x justify-end">
                <Button size="md" variant="outlined" color="ghost" onPress={onView}>مشاهده</Button>
                <Button size="md" variant="default" color="primary" onPress={onInvoiceSend}>ارسال فاکتور</Button>
            </div>
        </div>
    );
}

export default RecieptChooseBox;