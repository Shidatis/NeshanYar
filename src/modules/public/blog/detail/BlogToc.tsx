"use client";

import { IconAltArrowUp } from "icons";
import { useEffect, useState } from "react";
import { cn } from "st/utils/utils";

export type BlogTocItem = {
  id: string;
  title: string;
  children?: BlogTocItem[];
};

type Props = { items: BlogTocItem[] };

const TOC_CONTENT_ID = "blog-toc-content";

const BlogToc = ({ items }: Props) => {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const [isOpen, setIsOpen] = useState(true);
  console.log(items);
  useEffect(() => {
    const ids = items.flatMap((item) => [
      item.id,
      ...(item.children ?? []).map((child) => child.id),
    ]);
    const headings = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!headings.length) return;

    // Active = the last heading that has crossed the upper part of the viewport.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [items]);

  const linkClass = (id: string) =>
    cn(
      "transition-colors hover:text-font-brand",
      id === activeId ? "text-font-brand" : "text-font-neutral",
    );

  return (
    <nav
      aria-labelledby="blog-toc-title"
      className="border-border-subtle bg-surface-defaultWhite rounded-16r p-16x flex flex-col border"
    >
      <h2 id="blog-toc-title" className="heading-b6 text-font-brand">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={TOC_CONTENT_ID}
          onClick={() => setIsOpen((open) => !open)}
          className="gap-8x flex w-full cursor-pointer items-center justify-between text-start"
        >
          سرفصل‌های این مقاله
          <IconAltArrowUp
            aria-hidden
            width={20}
            height={20}
            className={cn(
              "text-font-default shrink-0 transition-transform duration-300",
              !isOpen && "rotate-180",
            )}
          />
        </button>
      </h2>
      {/* grid-rows 1fr ↔ 0fr animates the height; the divider collapses with the list. */}
      <div
        id={TOC_CONTENT_ID}
        inert={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-border-subtle mt-12x border-t" />
          <ol className="gap-12x body-base mt-12x flex flex-col">
            {items.map((item, index) => (
              <li key={item.id} className="gap-4x flex flex-col">
                <a
                  href={`#${item.id}`}
                  aria-current={item.id === activeId ? "location" : undefined}
                  className={linkClass(item.id)}
                >
                  {index + 1}. {item.title}
                </a>
                {/* {item.children?.length ? (
                  <ul className="gap-4x ps-16x flex list-disc flex-col">
                    {item.children.map((child) => (
                      <li key={child.id}>
                        <a
                          href={`#${child.id}`}
                          aria-current={
                            child.id === activeId ? "location" : undefined
                          }
                          className={linkClass(child.id)}
                        >
                          {child.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null} */}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </nav>
  );
};

export default BlogToc;
