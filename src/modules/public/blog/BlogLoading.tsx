const Skeleton = ({ className }: { className: string }) => (
  <div
    aria-hidden
    className={`bg-surface-subtle animate-pulse rounded-12r ${className}`}
  />
);

export const BlogTagsSkeleton = () => (
  <div
    aria-label="در حال بارگذاری دسته‌بندی‌ها"
    className="gap-16x flex min-h-10 flex-wrap"
  >
    {["w-20", "w-24", "w-28", "w-20", "w-24"].map((width, index) => (
      <Skeleton key={index} className={`h-10 ${width} rounded-full`} />
    ))}
  </div>
);

const BlogCardSkeleton = () => (
  <div className="border-border-subtle rounded-16r p-16x gap-16x flex min-h-[470px] flex-col border">
    <Skeleton className="h-[250px] w-full" />
    <div className="flex items-center justify-between">
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-5 w-24" />
    </div>
    <Skeleton className="h-6 w-3/4" />
    <Skeleton className="h-12 w-full" />
    <div className="mt-auto flex items-center justify-between">
      <Skeleton className="size-8 rounded-full" />
      <Skeleton className="h-10 w-24" />
    </div>
  </div>
);

export const FeaturedBlogsSkeleton = () => (
  <section className="gap-16x flex flex-col">
    <Skeleton className="h-10 w-36" />
    <div className="gap-16x grid w-full grid-cols-1 lg:grid-cols-2">
      {[0, 1].map((item) => (
        <Skeleton key={item} className="h-[420px] w-full lg:h-[254px]" />
      ))}
    </div>
  </section>
);

export const AllBlogsSkeleton = () => (
  <section
    id="all-blogs"
    aria-label="در حال بارگذاری مقالات"
    className="gap-16x scroll-mt-24 flex flex-col"
  >
    <Skeleton className="h-10 w-40" />
    <div className="gap-16x grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <BlogCardSkeleton key={index} />
      ))}
    </div>
  </section>
);
