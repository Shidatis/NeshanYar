import { IconArrowRightUp } from "icons";
import Button from "st/components/Button";
import type { ProactiveDashboardGroup } from "./proactiveSupport.types";

type Props = {
  groups: ProactiveDashboardGroup[];
  onOpenGroup: (group: ProactiveDashboardGroup) => void;
};

const ProactiveGroupCards = ({ groups, onOpenGroup }: Props) => {
  if (groups.length === 0) return null;

  return (
    <div className="gap-16x flex flex-col">
      <h2 className="heading-6 text-font-default">انواع سیگنال‌ها</h2>
      <div className="gap-12x grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8">
        {groups.map((group) => (
          <div
            key={group.code}
            className="border-border-strong bg-surface-default p-16x gap-16x flex min-h-[136px] flex-col rounded-16r border"
          >
            <div className="gap-8x flex flex-col">
              <span className="heading-6 text-font-default">{group.title}</span>
              <span className="caption-md text-font-neutral">
                {String(group.activeCategoryCount)} دسته‌بندی فعال
              </span>
            </div>
            <Button
              shape="rounded"
              iconOnly
              size="sm"
              className="mt-auto self-center md:self-start"
              icon={<IconArrowRightUp width={20} height={20} />}
              onPress={() => onOpenGroup(group)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProactiveGroupCards;
