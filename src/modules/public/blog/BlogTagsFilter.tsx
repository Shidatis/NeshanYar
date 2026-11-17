"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Tag from "st/components/Tag";

type BlogCategory = {
  id: string | number;
  slug: string;
  title: string;
};

const BlogTagsFilter = ({ items }: { items: BlogCategory[] }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("categorySlug");

  const handleCategoryChange = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (selectedCategory === slug) {
      params.delete("categorySlug");
    } else {
      params.set("categorySlug", slug);
    }

    params.delete("page");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });

    requestAnimationFrame(() => {
      document.getElementById("all-blogs")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  return (
    <div className="gap-16x flex flex-wrap">
      {items.map((item) => (
        <Tag
          key={item.id}
          selected={item.slug === selectedCategory}
          onClick={() => handleCategoryChange(item.slug)}
        >
          {item.title}
        </Tag>
      ))}
    </div>
  );
};

export default BlogTagsFilter;
