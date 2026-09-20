import { IconInfoCircle } from "icons";
import { cn } from "st/utils/utils";

interface IInlineProps {
    title?: string;
    description?: string;
    type?: "empty" | "error" | "success";
    Button1?: React.ReactNode;
    Button2?: React.ReactNode;
}
const Inline = ({ Button1, Button2, title, description, type = "empty" }: IInlineProps) => {
    return (
        <div className="flex items-center gap-24x">
            <div className={cn("flex items-center justify-center w-12 h-12 border border-dashed p-8x rounded-12r", type === "empty" ? "border-border-brand bg-surface-brandSubtle" : type === "error" ? "border-border-error bg-surface-errorSubtle" : "border-border-success bg-surface-successSubtle")}>
                <IconInfoCircle className={cn("", type === "empty" ? "text-font-brand" : type === "error" ? "text-font-error" : "text-font-success")} color="" />
            </div>
            <div className="flex flex-col gap-8x">
                <h5 className="heading-b5 text-font-default">
                    {title}
                </h5>
                <p className="body-base text-font-default">
                    {description}
                </p>
            </div>
            <div className="flex items-center gap-8x">
                {Button1}
                {Button2}
            </div>
        </div>
    );
}

export default Inline;