import type { ReactNode } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import {
  CARD_SURFACE,
  CARD_SURFACE_OVERLAY,
} from "@/modules/public/home/cardSurface";

/**
 * Public-site card (originally ProblemCard): brand gradient surface, hover lift + overlay.
 * twMerge is off so the shared surface classes are kept exactly as written.
 */
const infoCard = tv(
  {
    slots: {
      root: `${CARD_SURFACE} p-24x lg:max-xl:p-16x gap-8x flex min-h-[250px] flex-col`,
      overlay: CARD_SURFACE_OVERLAY,
      eyebrow: "body-base lg:max-xl:body-xs text-font-accent relative",
      icon: "text-font-secondary mb-8x relative flex",
      title: "heading-b5 lg:max-xl:heading-b6 text-font-default relative",
      description: "body-base lg:max-xl:body-xs relative",
      extra: "mt-8x relative",
    },
    variants: {
      /** center: content centred vertically (ProblemCard); start: top-aligned (contact cards with extra rows) */
      align: {
        center: { root: "justify-center" },
        start: { root: "" },
      },
    },
    defaultVariants: { align: "center" },
  },
  { twMerge: false },
);

type InfoCardProps = VariantProps<typeof infoCard> & {
  title: string;
  description: string;
  /** Small accent line above the title, e.g. "۰۱ / مشتری" */
  eyebrow?: ReactNode;
  /** Icon above the title */
  icon?: ReactNode;
  /** Extra content under the description (rows, buttons) */
  children?: ReactNode;
  className?: string;
};

const InfoCard = ({
  title,
  description,
  eyebrow,
  icon,
  children,
  align,
  className,
}: InfoCardProps) => {
  const styles = infoCard({ align });

  return (
    <article className={styles.root({ class: className })}>
      <span aria-hidden className={styles.overlay()} />
      {eyebrow && <span className={styles.eyebrow()}>{eyebrow}</span>}
      {icon && (
        <span aria-hidden className={styles.icon()}>
          {icon}
        </span>
      )}
      <h3 className={styles.title()}>{title}</h3>
      <p className={styles.description()}>{description}</p>
      {children && <div className={styles.extra()}>{children}</div>}
    </article>
  );
};

export default InfoCard;
