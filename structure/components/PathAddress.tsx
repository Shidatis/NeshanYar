"use client";
import { IconAltArrowLeft } from "icons";
// import { IconAltArrowRight } from "icons";
import { useRouter } from "next/navigation";
import React, { Fragment } from "react";
import { cn } from "st/utils/utils";
import { tv } from "tailwind-variants";

export type PathAddressType = {
  label: string;
  path?: string;
  onClick?: () => void;
};

interface IPathAddressProps {
  items: PathAddressType[];
  className?: string;
  varient?: "v1" | "v2";
}

const pathAddressStyle = tv({
  base: "flex  sm:hidden",
  variants: {
    varient: {
      v1: "py-20x px-24x bg-surface-subtle border-border-subtle w-full items-center border-b gap-8x",
      v2: "gap-8x",
    },
  },
  defaultVariants: {
    varient: "v1",
  },
});

const PathAddress: React.FC<IPathAddressProps> = ({
  items,
  className,
  varient,
}) => {
  const router = useRouter();

  return (
    <div className={pathAddressStyle({ varient, className })}>
      {items.map((it, ix) => (
        <Fragment key={"pathAdress-" + ix}>
          {ix !== 0 && <IconAltArrowLeft className="text-font-neutral" />}
          <span
            className={cn(
              items.length === ix + 1
                ? "text-font-brand"
                : "text-font-neutral",
              "body-base",
              it.path
                ? "hover:text-font-brand cursor-pointer"
                : "cursor-default",
            )}
            onClick={() => {
              if (it.path) router.push(it.path);
              else it?.onClick();
            }}
          >
            {it.label}
          </span>
        </Fragment>
      ))}
    </div>
  );
};

export default PathAddress;
