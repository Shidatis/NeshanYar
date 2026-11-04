import { cn } from "st/utils/utils";

type TruckLoaderProps = {
  /** Centre the loader in a full-viewport box (page/route loading) */
  fullPage?: boolean;
  className?: string;
};

/** Ball bouncing up steps (Uiverse.io by alexruix); colours follow the theme. LTR on purpose. */
const TruckLoader = ({ fullPage = false, className }: TruckLoaderProps) => {
  const loader = (
    <div
      dir="ltr"
      role="status"
      aria-busy="true"
      className={cn("flex size-fit items-center justify-center", className)}
    >
      <span className="sr-only">در حال بارگذاری</span>
      <div className="step-loader" />
    </div>
  );

  if (!fullPage) return loader;

  return (
    <div className="flex min-h-dvh items-center justify-center">{loader}</div>
  );
};

export default TruckLoader;
