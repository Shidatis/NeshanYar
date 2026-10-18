import { IconInfoCircle } from "icons";
import { cn } from "st/utils/utils";

interface IInlineProps {
  title?: string;
  description?: string;
  type?: "empty" | "error" | "success";
  Button1?: React.ReactNode;
  Button2?: React.ReactNode;
}

const Inline = ({
  Button1,
  Button2,
  title,
  description,
  type = "empty",
}: IInlineProps) => {
  return (
    <div className="gap-8x flex w-full flex-col items-center justify-center">
      <div
        className={cn(
          "rounded-12r p-8x flex size-[50px] shrink-0 items-center justify-center border border-dashed",
          type === "empty"
            ? "border-border-brand bg-surface-brandSubtle"
            : type === "error"
              ? "border-border-error bg-surface-errorSubtle"
              : "border-border-success bg-surface-successSubtle",
        )}
      >
        <IconInfoCircle
          className={cn(
            type === "empty"
              ? "text-font-brand"
              : type === "error"
                ? "text-font-error"
                : "text-font-success",
          )}
          color=""
          width={32}
          height={32}
        />
      </div>
      <div className="gap-8x flex min-w-0 flex-col text-center">
        <h5 className="heading-b5 text-font-default">{title}</h5>
        <p className="body-Mbase text-font-default">{description}</p>
      </div>
      {(Button1 || Button2) && (
        <div className="gap-8x flex shrink-0 items-center">
          {Button1}
          {Button2}
        </div>
      )}
    </div>
  );
};

export default Inline;