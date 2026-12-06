import type { IBlogArticleDetail } from "@/SSRFetchs/blog.service";
import SectionTitle from "@/components/SectionTitle";
import BlogCard from "@/modules/public/home/blog/BlogCard";
import { IconArrowLeft, IconClockCircle } from "icons";
import Image from "next/image";
import Link from "next/link";
import FaqItem from "st/components/Accordion/FaqItem";
import Button from "st/components/Button";
import { BLOG_ARTICLE_CONTENT_CLASSNAME } from "st/constants/blogArticleContent";
import { AllTab } from "st/constants/tabular";
import { cn, toPersianDateFull } from "st/utils/utils";
import { blogArticleHref } from "../blogLinks";
import BlogShare from "./BlogShare";
import BlogToc, { type BlogTocItem } from "./BlogToc";

const PRINT_CSS = `@media print {
  body:has([data-blog-print]) :not([data-blog-print], [data-blog-print] *, :has([data-blog-print])) {
    display: none !important;
  }
}`;

const decodeHeadingText = (value: string) =>
  value
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .trim();

const prepareArticleContent = (content: string) => {
  const items: BlogTocItem[] = [];
  const usedIds = new Set<string>();
  let headingIndex = 0;

  const nextId = (preferred?: string) => {
    const base =
      preferred?.trim().replace(/\s+/g, "-") ||
      `article-heading-${++headingIndex}`;
    let id = base;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${base}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);
    return id;
  };

  const html = content.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, level: string, attributes: string, innerHtml: string) => {
      const existingId = attributes.match(/\sid=["']([^"']+)["']/i)?.[1];
      const id = nextId(existingId);
      const attributesWithoutId = attributes.replace(
        /\s*id=["'][^"']*["']/i,
        "",
      );
      const attributesWithId = `${attributesWithoutId} id="${id}"`;

      if (level === "2") {
        items.push({ id, title: decodeHeadingText(innerHtml) });
      }

      return `<h${level}${attributesWithId}>${innerHtml}</h${level}>`;
    },
  );

  return { html, items };
};

const BlogDetail = ({ article }: { article: IBlogArticleDetail }) => {
  const { html: articleContent, items: tocItems } = prepareArticleContent(
    article.content,
  );

  return (
    <main className="home-section-x py-32x lg:py-48x gap-24x flex w-full flex-col print:p-0">
      <style>{PRINT_CSS}</style>
      <div className="gap-16x flex flex-col-reverse lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="مسیر صفحه" className="min-w-0">
          <ol className="body-base text-font-neutral gap-8x flex flex-wrap items-center">
            <li>
              <Link href={AllTab.home.link} className="hover:text-font-brand">
                {AllTab.home.label}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={AllTab.blog.link} className="hover:text-font-brand">
                {AllTab.blog.label}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-font-brand min-w-0">
              {article.title}
            </li>
          </ol>
        </nav>
        <Link href={AllTab.blog.link} className="shrink-0">
          <Button
            variant="outlined"
            color="ghost"
            shape="rounded"
            iconLeft={<IconArrowLeft />}
            className="w-full lg:w-auto"
          >
            بازگشت به لیست مقالات
          </Button>
        </Link>
      </div>

      <div className="gap-24x lg:gap-32x flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start print:block">
        <aside className="gap-16x flex flex-col lg:sticky lg:top-[calc(var(--navbar-height-scrolled)+16px)] lg:col-start-2 lg:row-start-1 print:hidden">
          {tocItems.length ? <BlogToc items={tocItems} /> : null}
          <BlogShare />

          <div className="bg-primary-50 border-border-brandSubtle rounded-16r gap-12x p-16x flex flex-col border">
            <h2 className="heading-6 text-font-brand">
              مدیریت فروش را ساده‌تر کن
            </h2>
            <p className="body-base text-font-neutral">
              مشتریان، فرصت‌های فروش و پیگیری‌ها را یکپارچه در یک مسیر منظم
              مدیریت کن.
            </p>
            <Link href={AllTab.features.link} className="self-start">
              <Button>آشنایی با تابلویار</Button>
            </Link>
          </div>
        </aside>

        <div className="gap-32x flex min-w-0 flex-col lg:col-start-1 lg:row-start-1">
          <header data-blog-print className="flex flex-col">
            <div className="rounded-16r relative h-[260px] overflow-hidden lg:h-[420px]">
              <Image
                src={article.featuredImageUrl}
                alt={article.imageAlt || article.title}
                fill
                priority
                sizes="(min-width: 1024px) 800px, 100vw"
                className="object-cover"
              />
            </div>

            <div className="border-border-subtle bg-surface-defaultWhite rounded-16r gap-16x p-24x mx-16x lg:mx-40x print:mt-16x relative z-10 -mt-20 flex flex-col border shadow-[0_8px_24px_rgba(178,178,178,0.35)] lg:-mt-32 print:mx-0 print:shadow-none">
              <span className="rounded-6r bg-accent-50 text-font-accent body-base px-8x py-8x self-start">
                {article.category.title}
              </span>
              <h1 className="heading-b4 text-font-default">{article.title}</h1>
              {article.shortDescription ? (
                <p className="body-base text-font-default">
                  {article.shortDescription}
                </p>
              ) : null}

              <div className="body-base text-font-neutral gap-x-16x gap-y-8x flex flex-wrap items-center">
                <span className="gap-4x flex items-center">
                  <IconClockCircle width={20} height={20} />
                  {article.readingTimeMinutes} دقیقه
                </span>
                <time dateTime={article.publishedAt}>
                  تاریخ: {toPersianDateFull(article.publishedAt)}
                </time>
                <span>نویسنده: {article.author.fullName}</span>
              </div>
            </div>
          </header>

          <article
            data-blog-print
            className={BLOG_ARTICLE_CONTENT_CLASSNAME}
            dangerouslySetInnerHTML={{ __html: articleContent }}
          />

          {article.faqs?.length ? (
            <section
              data-blog-print
              className="gap-16x flex flex-col"
              aria-label="سوالات متداول"
            >
              <SectionTitle>سوالات متداول</SectionTitle>
              <div
                className={cn(
                  "gap-16x grid w-full grid-cols-1 items-start",
                  article.faqs.length > 5 && "md:grid-cols-2",
                )}
              >
                {article.faqs.map((faq, index) => (
                  <FaqItem
                    key={`${faq.question}-${index}`}
                    title={faq.question}
                  >
                    {faq.answer}
                  </FaqItem>
                ))}
              </div>
            </section>
          ) : null}

          {article.relatedArticles?.length ? (
            <section className="gap-16x flex flex-col items-start print:hidden">
              <SectionTitle className="flex-row-reverse! items-center">
                مقالات مشابه
              </SectionTitle>
              <div className="gap-16x no-scrollbar flex w-full snap-x snap-proximity overflow-x-auto pb-4 lg:grid lg:grid-cols-2 lg:overflow-visible lg:pb-0 xl:grid-cols-3">
                {article.relatedArticles.map((item) => (
                  <BlogCard
                    key={item.id}
                    title={item.title}
                    description={item.shortDescription ?? ""}
                    category={item.category.title}
                    publishedAt={item.publishedAt}
                    readingTime={item.readingTimeMinutes}
                    author={item.author.fullName}
                    authorImageSrc={item.author.avatarUrl}
                    imageSrc={item.featuredImageUrl}
                    href={blogArticleHref(item.slug)}
                    className="w-[80%] min-w-[300px] shrink-0 snap-start sm:w-[45%] sm:min-w-[340px] lg:w-full lg:max-w-none lg:min-w-0"
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </main>
  );
};

export default BlogDetail;
