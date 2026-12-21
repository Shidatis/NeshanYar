"use client";

import HelpVideoPlayerModal from "@/components/modals/HelpVideoPlayerModal";
import type { MediaDisplayPageId } from "@/modules/admin/media/media.static";
import { StepTransition } from "@/modules/auth/StepTransition";
import { useMemo, useState } from "react";
import type { Key } from "react-aria-components";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import { GetApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { toHelpTutorial } from "./help.format";
import { HELP_TABS } from "./helpData";
import type {
  HelpMediaListItem,
  HelpMediaListResponse,
  HelpTutorial,
} from "./help.types";
import TutorialsSlider from "./TutorialsSlider";

type HelpTabsProps = {
  /** Media `displayPage` when client-fetching. Defaults to dashboard help. */
  displayPage?: MediaDisplayPageId;
  /**
   * Preloaded media items (e.g. SSR). When set, no client fetch runs;
   * tab changes only filter this list locally.
   */
  initialItems?: HelpMediaListItem[];
};

const firstTabWithItems = (tutorials: HelpTutorial[]) =>
  HELP_TABS.find((item) =>
    tutorials.some((tutorial) => tutorial.categoryId === item.id),
  )?.id ?? HELP_TABS[0].id;

const HelpTabs = ({
  displayPage = "help",
  initialItems,
}: HelpTabsProps) => {
  const [selectedTab, setSelectedTab] = useState<Key | null>(null);
  const playerRef = useModalRef();
  const hasInitial = initialItems != null;

  const { data, isLoading, isError } = useApiQuery<HelpMediaListResponse>({
    url: GetApi.dashboardMedia.url,
    queryKey: [...GetApi.dashboardMedia.key, displayPage],
    params: {
      type: "video",
      displayPage,
      limit: 100,
      page: 1,
    },
    queryOptions: {
      enabled: !hasInitial,
    },
  });

  const allTutorials = useMemo(() => {
    const source = hasInitial ? initialItems : (data?.data?.items ?? []);
    return source.map(toHelpTutorial);
  }, [hasInitial, initialItems, data]);

  const tab = selectedTab ?? firstTabWithItems(allTutorials);

  const tutorials = useMemo(
    () => allTutorials.filter((item) => item.categoryId === String(tab)),
    [allTutorials, tab],
  );

  const openTutorial = (tutorial: HelpTutorial) => {
    playerRef.current.open({
      tutorialId: tutorial.id,
      playlist: tutorials,
    });
  };

  const showLoading = !hasInitial && isLoading;
  const showError = !hasInitial && isError;

  return (
    <div className="gap-24x flex w-full min-w-0 flex-col">
      <RSegmentedTabs
        ariaLabel="دسته‌بندی آموزش‌ها"
        items={HELP_TABS}
        value={tab}
        onSelectChange={setSelectedTab}
        indicator
        className="min-w-0"
        tabListClassName="bg-surface-default p-8x gap-8x! no-scrollbar w-full min-w-0 flex-row! flex-nowrap! overflow-x-auto rounded-12r!"
        indicatorClassName="bg-primary-600 rounded-8r! border-0 shadow-none"
        tabClassName="body-base text-font-default px-16x py-8x flex-none 2xl:flex-1 rounded-8r! border-0 whitespace-nowrap hover:bg-transparent hover:text-font-brand data-[selected=true]:text-font-inverse data-[selected=true]:shadow-none data-[selected=true]:hover:text-font-inverse"
      />
      <StepTransition stepKey={tab}>
        {showLoading ? (
          <p className="body-base text-font-neutral py-32x text-center">
            در حال بارگذاری...
          </p>
        ) : showError ? (
          <p className="body-base text-font-neutral py-32x text-center">
            دریافت آموزش‌ها با خطا مواجه شد.
          </p>
        ) : (
          <TutorialsSlider
            key={String(tab)}
            items={tutorials}
            onSelect={openTutorial}
          />
        )}
      </StepTransition>
      <HelpVideoPlayerModal ref={playerRef} />
    </div>
  );
};

export default HelpTabs;
