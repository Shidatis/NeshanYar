import {
  TUTORIAL_CARD_THUMB_ASPECT_CLASS,
  TUTORIAL_SKELETON_SLIDE_CLASS,
} from "./tutorials.layout";

type TutorialsSliderSkeletonProps = {
  withTabs?: boolean;
};

const TutorialsSliderSkeleton = ({
  withTabs = false,
}: TutorialsSliderSkeletonProps) => (
  <div
    aria-label="در حال بارگذاری آموزش‌ها"
    className="gap-24x flex w-full flex-col"
  >
    {withTabs ? (
      <div
        aria-hidden
        className="bg-surface-subtle rounded-12r h-12 w-full animate-pulse"
      />
    ) : null}
    <div aria-hidden className="gap-16x flex w-full overflow-hidden">
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className={`border-border-subtle bg-surface-defaultWhite gap-12x rounded-16r p-12x flex shrink-0 flex-col border ${TUTORIAL_SKELETON_SLIDE_CLASS}`}
        >
          <div
            className={`bg-surface-subtle ${TUTORIAL_CARD_THUMB_ASPECT_CLASS} w-full animate-pulse rounded-12r`}
          />
          <div className="bg-surface-subtle h-5 w-4/5 animate-pulse rounded-full" />
          <div className="bg-surface-subtle h-4 w-1/2 animate-pulse rounded-full" />
        </div>
      ))}
    </div>
  </div>
);

export default TutorialsSliderSkeleton;
