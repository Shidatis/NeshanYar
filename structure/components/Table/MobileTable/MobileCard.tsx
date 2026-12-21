import { PropsWithChildren } from "react";
import { cn } from "st/utils/utils";

interface IMobileCardProps extends PropsWithChildren {
  className?: string;
  onCardClick?: (item: any) => void;
}

const MobileCard: React.FC<IMobileCardProps> = ({
  children,
  className,
  onCardClick,
}) => {
  return (
    <div
      className={cn(
        "rounded-8 gap-2x p-2x bg-bgLight flex flex-col border border-surface-defaultWhite",
        className,
      )}
      onClick={onCardClick}
    >
      {children}
    </div>
  );
};

export const MCText = (
  text: string | [string, string],
  size?: "md" | "rg",
  className?: string,
  splitter?: boolean,
) => {
  const isArray = Array.isArray(text);

  const Classes = cn(
    size === "md" ? "medium-md" : "body-base",
    isArray ? "text-font-neutralLight" : "text-font-neutral",
    className,
  );
  let content;
  if (isArray)
    content = !splitter ? text[0] + ": " + text[1] : text[0] + " " + text[1];
  else content = text;
  return <span className={Classes}>{content}</span>;
};

export default MobileCard;
