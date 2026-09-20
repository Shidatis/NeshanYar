"use client";
import { useMediaQuery } from "st/hooks/useMediaQuery";
import type { ReactElement } from "react";

type MediaQueryProps = {
  children: ReactElement;
  size: number;
  isHigher?: boolean;
};

const MediaQuery = ({ children, size, isHigher = true }: MediaQueryProps) => {
  const isHigherRes = useMediaQuery(`(min-width:${size}px)`);

  if (isHigher === isHigherRes) return children;
  return null;
};

export default MediaQuery;
