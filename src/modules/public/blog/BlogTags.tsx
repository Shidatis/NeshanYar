import React from "react";
import Tag from "st/components/Tag";

const items = [
  "همه مطالب",
  "فروش و مشتریان",
  "مدیریت کسب‌وکار",
  "صنعت تابلوسازی",
  "ابزارها و فناوری",
];

const BlogTags = () => {
  return (
    <div className="gap-16x flex flex-wrap">
      {items.map((it) => (
        <Tag key={it}>{it}</Tag>
      ))}
    </div>
  );
};

export default BlogTags;
