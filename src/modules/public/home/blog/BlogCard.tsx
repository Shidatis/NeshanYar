import Image from "next/image";
import Button from "st/components/Button";

type BlogCardProps = {
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  readingTime: string;
  author: string;
  imageSrc: string;
};

const BlogCard = ({
  title,
  description,
  category,
  publishedAt,
  readingTime,
  author,
  imageSrc,
}: BlogCardProps) => {
  return (
    <article className="border-border-subtle bg-surface-defaultWhite rounded-16r gap-16x p-16x hover:border-border-brand flex w-[300px] max-w-full shrink-0 flex-col border transition-[border-color,box-shadow] duration-300 ease-in-out hover:shadow-[0_4px_12px_rgba(178,178,178,0.35)] lg:w-auto lg:max-w-none">
      <div className="gap-8x flex flex-col">
        <div className="rounded-10r p-12x relative flex h-[250px] items-start justify-between overflow-hidden">
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes="268px"
            className="object-cover"
          />
          <span aria-hidden className="absolute inset-0 bg-black/20" />

          <span className="rounded-6r bg-accent-50 text-font-accent body-base px-8x py-8x relative z-10">
            {category}
          </span>

          <button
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
          </button>
        </div>

        <div className="body-base text-font-neutral flex items-center justify-between font-light">
          <span className="gap-8x flex items-center">
            <Image
              src="/images/public/home/blog/clock.svg"
              alt=""
              width={20}
              height={20}
            />
            {readingTime}
          </span>
          <time>{publishedAt}</time>
        </div>
      </div>

      <div className="gap-8x flex flex-col">
        <h3 className="heading-b6 text-font-default">{title}</h3>
        <p className="body-base text-font-default">{description}</p>
      </div>

      <div className="border-border-subtle mt-auto border-t" />

      <div className="gap-16x flex items-center justify-between">
        <div className="gap-8x flex min-w-0 flex-1 items-center ">
          <span
            aria-hidden
            className="bg-surface-subtle size-8 shrink-0 rounded-full"
          />
          <span className="body-base text-font-default truncate">{author}</span>
        </div>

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
      </div>
    </article>
  );
};

export default BlogCard;
