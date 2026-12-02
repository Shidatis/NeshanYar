import { cn } from "st/utils/utils";

export default function LoadingSpinner({
  color = "brand",
  fullPage = true,
  className,
}: {
  color?: "brand" | "secondary" | "accent" | "success" | "warning" | "error";
  fullPage?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-center",
        fullPage && "min-h-dvh",
        className,
      )}
    >
      <div
        className={`border-border-${color} h-8 w-8 shrink-0 animate-spin rounded-full border-2 border-t-transparent`}
      />
    </div>
  );
}
