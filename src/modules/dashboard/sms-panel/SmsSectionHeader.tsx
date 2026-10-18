type Props = { title: string; description: string };

/** Section title + description with a dashed bottom divider */
const SmsSectionHeader = ({ title, description }: Props) => (
  <div className="gap-8x pb-16x border-border-subtle flex flex-col border-b border-dashed">
    <h6 className="heading-b6 text-font-default">{title}</h6>
    <p className="body-base text-font-neutral">{description}</p>
  </div>
);

export default SmsSectionHeader;
