"use client";

import HelpVideoPlayerModal from "@/components/modals/HelpVideoPlayerModal";
import {
  groupTutorialsByCategory,
  toHelpTutorial,
} from "@/modules/dashboard/help/help.format";
import type {
  HelpMediaListItem,
  HelpTutorial,
} from "@/modules/dashboard/help/help.types";
import TutorialsEmpty from "@/modules/dashboard/help/TutorialsEmpty";
import TutorialsSlider from "@/modules/dashboard/help/TutorialsSlider";
import { useMemo } from "react";
import { useModalRef } from "st/hooks/ModalRef";

type HomeTutorialsGalleryProps = {
  items: HelpMediaListItem[];
};

const HomeTutorialsGallery = ({ items }: HomeTutorialsGalleryProps) => {
  const playerRef = useModalRef();
  const groups = useMemo(
    () => groupTutorialsByCategory(items.map(toHelpTutorial)),
    [items],
  );

  const openTutorial = (tutorial: HelpTutorial, playlist: HelpTutorial[]) => {
    playerRef.current.open({
      tutorialId: tutorial.id,
      playlist,
    });
  };

  if (groups.length === 0) {
    return (
      <TutorialsEmpty
        title="آموزشی وجود ندارد"
        description="هنوز ویدیوی آموزشی ثبت نشده است. بعداً دوباره سر بزنید."
      />
    );
  }

  return (
    <div className="gap-40x flex w-full min-w-0 flex-col">
      {groups.map((group) => (
        <div key={group.id} className="gap-16x flex w-full min-w-0 flex-col">
          <h3 className="heading-b6 text-font-default">{group.label}</h3>
          <TutorialsSlider
            items={group.items}
            onSelect={(tutorial) => openTutorial(tutorial, group.items)}
          />
        </div>
      ))}
      <HelpVideoPlayerModal ref={playerRef} />
    </div>
  );
};

export default HomeTutorialsGallery;
