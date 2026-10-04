import { useMemo } from "react";
import Badge from "st/components/Badge";

interface ICardProps {
    title: string;
    description: string;
    type: "empty" | "error" | "success";
    Button1?: React.ReactNode;
    Button2?: React.ReactNode;
}
const Card = ({ title, description, type, Button1, Button2 }: ICardProps) => {
    const badgeColor = useMemo(() => {
        switch (type) {
        case "empty":
            return "primary";
        case "error":
            return "error";
        case "success":
            return "success";
        default:
            return "primary";
    }
    }, [type]);
    const badgeText = useMemo(() => {
        switch (type) {
        case "empty":
            return "اطلاعیه عدم وجود داده";
        case "error":
            return "خطای شبکه";
        case "success":
            return "عملیات موفقیت آمیز";
        default:
            return "primary";
    }
    }, [type]);
    return (
        <div className="flex flex-col gap-24x">
            <div className="flex items-center justify-center">
                <Badge color={badgeColor} variant="outlined" shape="default" size="sm">{badgeText}</Badge>
            </div>
                <div className="flex flex-col gap-8x">
                    <h5 className="heading-b5 text-font-defaultBlack text-center">
                        {title}
                    </h5>
                    <p className="body-base text-font-default text-center">
                        {description}
                    </p>
                </div>
                {(Button1 || Button2) && (
                  <div className="flex items-center gap-8x justify-center">
                    {Button1}
                    {Button2}
                  </div>
                )}
        </div>
    );
}

export default Card;