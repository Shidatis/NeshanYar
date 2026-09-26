import React, { PropsWithChildren } from "react";
import { cn } from "tailwind-variants";

interface IDashboardCardProps extends PropsWithChildren {
  className?: string;
}

const DashboardCard = ({ children, className }: IDashboardCardProps) => {
  return (
    <div className={cn("p-24x md:p-16x md:rounded-16r", className)}>
      {children}
    </div>
  );
};

export default DashboardCard;
