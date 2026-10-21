import type { PropsWithChildren } from "react";

export default function DashboardTemplate({ children }: PropsWithChildren) {
  return <div className="page-enter h-full">{children}</div>;
}
