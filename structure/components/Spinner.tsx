import { cn } from "st/utils/utils";
import React from "react";

interface ISpinnerProps {
  className?: string;
  size?: number;
}

const Spinner: React.FC<ISpinnerProps> = ({ className, size = 48 }) => {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={cn("spinner", className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {[...Array(12)].map((_, i) => (
        <rect
          key={i}
          x="23"
          y="4"
          width="2"
          height="10"
          rx="1"
          transform={`rotate(${i * 30} 24 24)`}
          className="spinner-line"
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </svg>
  );
};

export default Spinner;
