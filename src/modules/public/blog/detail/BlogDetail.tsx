import SectionTitle from "@/components/SectionTitle";
import BlogCard from "@/modules/public/home/blog/BlogCard";
import { IconArrowLeft, IconClockCircle } from "icons";
import Image from "next/image";
import Link from "next/link";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { blogArticleHref } from "../blogLinks";
import {
  BLOG_ARTICLES,
  BLOG_IMAGE,
  BLOG_MOCK_CONTENT,
  type BlogArticle,
  type BlogContentBlock,
} from "../blogMock";
import BlogShare from "./BlogShare";
import BlogToc from "./BlogToc";

const SIMILAR_LIMIT = 3;

/**
 * Print only the article: everything that is not a printable block, inside one,
 * or an ancestor of one is hidden (navbar, footer, breadcrumb, sidebar, similar).
 * Scoped with :has() so it only applies on pages that render this component.
 */
const PRINT_CSS = `@media print {
  body:has([data-blog-print]) :not([data-blog-print], [data-blog-print] *, :has([data-blog-print])) {
    display: none !important;
  }
}`;

const Paragraphs = ({ block }: { block: BlogContentBlock }) => (
  <>
    {block.paragraphs.map((paragraph) => (
      <p key={paragraph} className="body-base text-font-default leading-8">
        {paragraph}
      </p>
    ))}
    {block.bullets?.length ? (
      <ul className="body-base text-font-default ps-24x gap-4x flex list-disc flex-col">
        {block.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    ) : null}
  </>
);

const BlogDetail = ({ article }: { article: BlogArticle }) => {
  const similar = BLOG_ARTICLES.filter((item) => item.id !== article.id).slice(
    0,
    SIMILAR_LIMIT,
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
        {/* Sidebar first in DOM so it sits above the article on mobile; left column on desktop. */}
        <aside className="gap-16x flex flex-col lg:sticky lg:top-[calc(var(--navbar-height-scrolled)+16px)] lg:col-start-2 lg:row-start-1">
          <BlogToc items={BLOG_MOCK_CONTENT} />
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
          <div data-blog-print className="flex flex-col">
            <div className="rounded-16r relative h-[260px] overflow-hidden lg:h-[420px]">
              <Image
                src={BLOG_IMAGE}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 800px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="border-border-subtle bg-surface-defaultWhite rounded-16r gap-16x p-24x mx-16x lg:mx-40x print:mt-16x relative z-10 -mt-20 flex flex-col border shadow-[0_8px_24px_rgba(178,178,178,0.35)] lg:-mt-32 print:mx-0 print:shadow-none">
              <span className="rounded-6r bg-accent-50 text-font-accent body-base px-8x py-8x self-start">
                {article.category}
              </span>
              <h1 className="heading-b4 text-font-default">{article.title}</h1>
              <p className="body-base text-font-default">
                {article.description}
              </p>
              <div className="body-base text-font-neutral gap-x-16x gap-y-8x flex flex-wrap items-center">
                <span className="gap-4x flex items-center">
                  <IconClockCircle width={20} height={20} />
                  {article.readingTime}
                </span>
                <span>تاریخ: {article.publishedAt}</span>
                <span>نویسنده: {article.author}</span>
              </div>
            </div>
          </div>

          <article data-blog-print className="gap-16x flex flex-col">
            {BLOG_MOCK_CONTENT.map((block) => (
              <section key={block.id} className="gap-12x flex flex-col">
                <h2
                  id={block.id}
                  className="heading-b5 text-font-default scroll-mt-32"
                >
                  {block.title}
                </h2>
                <Paragraphs block={block} />
                {block.children?.map((child) => (
                  <section key={child.id} className="gap-8x flex flex-col">
                    <h3
                      id={child.id}
                      className="heading-b6 text-font-default scroll-mt-32"
                    >
                      {child.title}
                    </h3>
                    <Paragraphs block={child} />
                  </section>
                ))}
              </section>
            ))}
          </article>

          {similar.length ? (
            <section className="gap-16x flex flex-col items-start">
              <SectionTitle className="flex-row-reverse! items-center">
                مقالات مشابه
              </SectionTitle>
              {/* Below lg: one swipeable row (gentle snap); lg+: the grid. */}
              <div className="gap-16x no-scrollbar flex w-full snap-x snap-proximity overflow-x-auto pb-4 lg:grid lg:grid-cols-2 lg:overflow-visible lg:pb-0 xl:grid-cols-3">
                {similar.map((item) => (
                  <BlogCard
                    key={item.id}
                    {...item}
                    imageSrc={BLOG_IMAGE}
                    href={blogArticleHref(item.id)}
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
