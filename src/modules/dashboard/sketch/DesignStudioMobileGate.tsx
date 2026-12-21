"use client";

import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

/** Design Studio is available on phone, tablet, and desktop. */
const DesignStudioMobileGate = ({ children }: Props) => children;

export default DesignStudioMobileGate;
