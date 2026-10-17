import React, { useEffect } from "react";
import { useKeenSlider } from "keen-slider/react";
import "keen-slider/keen-slider.min.css";
import { cn } from "st/utils/utils";
import { resizeObserverPlugin } from "./resizeObserverPlugin";

interface ITextSliderProps {
  items: (string | React.ReactNode)[];
  perView?: number;
  spacing?: number;
  className?: string;
  itemClassName?: string;
}

const TextSlider: React.FC<ITextSliderProps> = ({
  items,
  perView = 4,
  spacing = 0,
  className,
  itemClassName,
}) => {
  const [sliderRef, instanceRef] = useKeenSlider<HTMLDivElement>({
    rtl: true,

    loop: true,

    mode: "snap",

    slides: {
      perView,
      spacing,
    },

    // defaultAnimation: {
    //   duration: 500,
    // },

    // renderMode: "precision",
  }, [resizeObserverPlugin]);

  useEffect(() => {
    if (!instanceRef.current) return;

    const interval = setInterval(() => {
      instanceRef.current?.next();
    }, 2500);

    return () => {
      clearInterval(interval);
    };
  }, [instanceRef]);

  return (
    <div
      ref={sliderRef}
      dir="rtl"
      className={cn("keen-slider w-full overflow-hidden", className)}
    >
      {items.map((it, ix) => (
        <div
          key={ix}
          className={cn(
            `
            keen-slider__slide
            flex
            items-center
            justify-center
            border-2
            border-x-1
            border-orange-500
            bg-white
            px-4
            py-3
            text-center
          `,
            itemClassName,
          )}
        >
          {it}
        </div>
      ))}
    </div>
  );
};

export default TextSlider;
