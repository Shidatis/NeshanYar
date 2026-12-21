import SectionTitle from "@/components/SectionTitle";
import { IconArrowLeft } from "icons";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import { FAQ_CATEGORIES, type FaqCategoryId } from "@/constants/faq";

const FaqCategory = ({
  onSelect,
}: {
  onSelect: (id: FaqCategoryId) => void;
}) => {
  return (
    <section className="py-48x lg:py-64x home-section-x gap-40x flex flex-col">
      <SectionTitle>دسته‌بندی سؤالات</SectionTitle>
      <div className="gap-16x grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {FAQ_CATEGORIES.map((it, index) => (
          <div
            key={it.id}
            className={cn(
              "py-24x px-16x gap-16x bg-surface-default rounded-8r flex flex-col justify-between",
              index === 3 && "md:col-span-[1.5] lg:col-span-1",
              index === 4 && "col-span-2 md:col-span-[1.5] lg:col-span-1",
            )}
          >
            <div className="gap-8x flex flex-col">
              <h3 className="heading-b6">{it.label}</h3>
              <p className="body-base">{it.desc}</p>
            </div>
            <Button
              iconLeft={<IconArrowLeft className="rotate-135" />}
              aria-label={it.label}
              onPress={() => onSelect(it.id)}
              shape="rounded"
              color="ghost"
              variant="outlined"
              className="w-fit"
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default FaqCategory;
