"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { cn, toPersianDateFull } from "st/utils/utils";

type BlogCardProps = {
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  readingTime: number | string;
  author: string;
  authorImageSrc?: string;
  imageSrc: string;
  variant?: "vertical" | "horizontal";
  href?: string;
  className?: string;
};

const BlogCard = ({
  title,
  description,
  category,
  publishedAt,
  readingTime,
  author,
  imageSrc,
  authorImageSrc,
  variant = "vertical",
  href,
  className,
}: BlogCardProps) => {
  const isHorizontal = variant === "horizontal";
  const router = useRouter();
  const media = (
    <div
      className={cn(
        "rounded-10r p-12x relative flex items-start justify-between overflow-hidden",
        isHorizontal
          ? "h-[200px] w-full shrink-0 sm:h-auto sm:min-h-[220px] sm:w-2/5"
          : "h-[250px]",
      )}
    >
      <Image
        src={imageSrc}
        alt=""
        fill
        sizes={isHorizontal ? "(min-width: 640px) 240px, 100vw" : "268px"}
        className="object-cover"
      />
      <span aria-hidden className="absolute inset-0 bg-black/20" />

      <span className="rounded-6r bg-accent-50 text-font-accent body-base px-8x py-8x relative z-10">
        {category}
      </span>

      {/* <button
        type="button"
        aria-label="ذخیره مقاله"
        className="rounded-8r relative z-10 flex size-[42px] cursor-pointer items-center justify-center bg-neutral-50 transition-colors hover:bg-white"
      >
        <Image
          src="/images/public/home/blog/bookmark.svg"
          alt=""
          width={24}
          height={24}
        />
      </button> */}
    </div>
  );

  const meta = (
    <div className="body-base text-font-neutral flex items-center justify-between font-light">
      <span className="gap-8x flex items-center">
        <Image
          src="/images/public/home/blog/clock.svg"
          alt=""
          width={20}
          height={20}
        />
        {typeof readingTime === "number" ? `${readingTime} دقیقه` : readingTime}
      </span>
      <time>{toPersianDateFull(publishedAt)}</time>
    </div>
  );

  const text = (
    <div className="gap-8x flex flex-col">
      <h3 className="heading-b6 text-font-default">{title}</h3>
      <p className="body-base text-font-default">{description}</p>
    </div>
  );

  const readButton = (
    <Button
      size="lg"
      className="shrink-0"
      iconLeft={
        <Image
          src="/images/public/home/blog/arrow-left.svg"
          alt=""
          width={24}
          height={24}
        />
      }
    >
      مطالعه
    </Button>
  );

  const footer = (
    <div className="gap-16x flex items-center justify-between">
      <div className="gap-8x flex min-w-0 flex-1 items-center ">
        {authorImageSrc ? (
          <span className="relative size-8 shrink-0 overflow-hidden rounded-full">
            <Image
              src={authorImageSrc}
              alt={author}
              fill
              sizes="64px"
              className="object-cover"
            />
          </span>
        ) : (
          <span
            aria-hidden
            className="bg-surface-subtle size-8 shrink-0 rounded-full"
          />
        )}

        <span className="body-base text-font-default truncate">{author}</span>
      </div>

      {href ? (
        <Link href={href} className="shrink-0">
          {readButton}
        </Link>
      ) : (
        readButton
      )}
    </div>
  );

  if (isHorizontal) {
    return (
      <article
        className={cn(
          "border-border-subtle bg-surface-defaultWhite rounded-16r gap-16x p-16x hover:border-border-brand flex w-full flex-col border transition-[border-color,box-shadow] duration-300 ease-in-out hover:shadow-[0_4px_12px_rgba(178,178,178,0.35)] sm:flex-row",
          className,
        )}
      >
        {media}
        <div className="gap-16x flex min-w-0 flex-1 flex-col">
          {meta}
          {text}
          <div className="mt-auto">{footer}</div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "border-border-subtle bg-surface-defaultWhite rounded-16r gap-16x p-16x hover:border-border-brand flex w-[300px] max-w-full shrink-0 cursor-pointer flex-col border transition-[border-color,box-shadow] duration-300 ease-in-out hover:shadow-[0_4px_12px_rgba(178,178,178,0.35)] lg:w-auto lg:max-w-none",
        className,
      )}
      onClick={() => {
        if (href) {
          router.push(href);
        }
      }}
    >
      <div className="gap-8x flex flex-col">
        {media}
        {meta}
      </div>

      {text}

      <div className="border-border-subtle mt-auto border-t" />

      {footer}
    </article>
  );
};

export default BlogCard;
