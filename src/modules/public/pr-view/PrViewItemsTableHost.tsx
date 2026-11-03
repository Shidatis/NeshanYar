"use client";

import dynamic from "next/dynamic";

const PrViewItemsTableHost = dynamic(() => import("./PrViewItemsTable"), {
  ssr: false,
  loading: () => (
    <div className="bg-surface-default rounded-12r h-48 w-full animate-pulse" />
  ),
});

export default PrViewItemsTableHost;
