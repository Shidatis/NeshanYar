"use client";

import { IconAltArrowUp } from "icons";
import { useEffect, useState } from "react";
import { cn } from "st/utils/utils";

export type BlogTocItem = {
  id: string;
  title: string;
};

type Props = { items: BlogTocItem[] };

const TOC_CONTENT_ID = "blog-toc-content";

const readNavbarOffset = () => {
  const styles = getComputedStyle(document.documentElement);
  const raw =
    styles.getPropertyValue("--navbar-height-scrolled").trim() ||
    styles.getPropertyValue("--navbar-height").trim() ||
    "72px";
  const parsed = Number.parseFloat(raw);
  // Match sticky offset used by the article layout (+16px breathing room).
  return Number.isFinite(parsed) ? parsed + 16 : 88;
};

const BlogToc = ({ items }: Props) => {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!headings.length) return;

    const updateActive = () => {
      const offset = readNavbarOffset();
      let currentId = headings[0].id;

      for (const heading of headings) {
        if (heading.getBoundingClientRect().top - offset <= 0) {
          currentId = heading.id;
          continue;
        }
        break;
      }

      setActiveId((prev) => (prev === currentId ? prev : currentId));
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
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
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={item.id === activeId ? "location" : undefined}
                  className={linkClass(item.id)}
                  onClick={() => setActiveId(item.id)}
                >
                  {index + 1}. {item.title}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </nav>
  );
};

export default BlogToc;
