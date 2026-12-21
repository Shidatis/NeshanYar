import { IconPlay } from "icons";

type TutorialsEmptyProps = {
  title?: string;
  description?: string;
};

const TutorialsEmpty = ({
  title = "آموزشی در این دسته وجود ندارد",
  description = "برای این موضوع هنوز ویدیویی ثبت نشده است. دسته دیگری را انتخاب کنید یا بعداً دوباره سر بزنید.",
}: TutorialsEmptyProps) => (
  <div className="border-border-subtle from-surface-defaultWhite via-surface-brandSubtle to-surface-defaultWhite rounded-16r p-32x lg:p-40x flex w-full flex-col items-center border border-dashed bg-linear-to-br text-center">
    <div className="bg-surface-brandMuted/60 mb-16x flex size-14 items-center justify-center rounded-full">
      <IconPlay className="text-font-brand" width={28} height={28} />
    </div>
    <h6 className="heading-b6 text-font-default">{title}</h6>
    <p className="body-base text-font-neutral mt-8x max-w-[28rem]">
      {description}
    </p>
  </div>
);

export default TutorialsEmpty;
