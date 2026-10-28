import Image from "next/image";
import { IconCheck } from "icons";
import { IMAGE_HOVER_ZOOM } from "../../home/cardSurface";
import { cn } from "tailwind-variants";

export type FeatureStepProps = {
  /** Persian digits, e.g. "۰۱" */
  number: string;
  titleLines: string[];
  description: string;
  listTitle: string;
  items: string[];
  image: string;
  /** Step 1 style: white box with «نتیجه برای تابلوساز:» */
  resultText?: string;
  /** Later steps: brandSubtle box titled «مثال کاربردی» */
  exampleText?: string;
  /** Desktop only: image column on the right, text on the left */
  reversed?: boolean;
};

const FeatureStep = ({
  number,
  titleLines,
  description,
  listTitle,
  items,
  image,
  resultText,
  exampleText,
  reversed = false,
}: FeatureStepProps) => {
  return (
    <section
      data-snap
      className={`home-screen flex flex-col justify-center ${reversed ? "bg-surface-defaultWhite" : "bg-surface-default"}`}
    >
      <div
        className={`home-section-x  py-40x lg:py-64x gap-32x lg:gap-40x flex flex-col lg:flex-row lg:items-center ${reversed ? "lg:flex-row-reverse" : ""}`}
      >
        {/* Text */}
        <div className="gap-32x flex flex-1 flex-col items-start">
          <span className="bg-accent-50 border-border-accent rounded-6r p-8x body-base text-font-accent flex min-w-[38px] items-center justify-center border">
            {number}
          </span>

          <div className="gap-16x flex flex-col">
            <h2 className="heading-b5 text-font-default">
              {titleLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
            <p className="body-base text-font-default">{description}</p>
          </div>

          <div className="gap-16x flex flex-col">
            <h3 className="heading-b6 text-font-default">{listTitle}</h3>
            <ul className="gap-8x flex flex-col">
              {items.map((item) => (
                <li
                  key={item}
                  className="gap-8x body-base text-font-default flex items-start"
                >
                  <IconCheck
                    width={24}
                    height={24}
                    className="text-font-brand shrink-0"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Image + result */}
        <div className="gap-24x flex flex-1 flex-col">
          <div
            className={cn(
              "rounded-8r border-border-brandSubtle group relative aspect-[4096/2276] w-full overflow-hidden border-[0.5px] shadow-md",
              IMAGE_HOVER_ZOOM,
            )}
          >
            <Image
              src={image}
              alt=""
              fill
              sizes="(min-width: 1800px) 800px, (min-width: 1024px) 45vw, 100vw"
              className="object-cover object-top"
            />
          </div>
          {resultText && (
            <p className="bg-surface-defaultWhite border-border-default rounded-8r p-16x body-base text-font-default border">
              <span className="heading-b6 text-font-brand">
                نتیجه برای تابلوساز:
              </span>
              {resultText}
            </p>
          )}
          {exampleText && (
            <div className="bg-surface-brandSubtle border-border-brandSubtle rounded-8r p-16x gap-8x flex w-full flex-col border">
              <h4 className="heading-b6 text-font-brand">مثال کاربردی</h4>
              <p className="body-base text-font-default">{exampleText}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default FeatureStep;
