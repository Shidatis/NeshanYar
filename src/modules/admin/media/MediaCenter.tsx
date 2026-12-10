"use client";

import MediaCard from "./MediaCard";

const MediaCenter = () => {
  return (
    <div className="p-16x">
      <MediaCard
        title="آموزش ثبت مشتری"
        imageSrc="/images/public/home/hero/dashboard.webp"
        imageAlt="پیش‌نمایش آموزش ثبت مشتری"
        typeLabel="ویدیو"
        date="1405/9/18"
        fileSize="11.92 MB"
        fileName="tutorial.mp4"
        pageLabel="راهنما"
        categoryLabel="آموزشی"
        link="https://neshanyar.ir"
      />
    </div>
  );
};

export default MediaCenter;
