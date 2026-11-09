import type { Metadata } from "next";
import { DesignPage } from "@/modules/dashboard/design/DesignPage";
import { DesignScripts } from "@/modules/dashboard/design/DesignScripts";

export const metadata: Metadata = {
  title: "طراحی تابلو",
  description: "ویرایش طراحی و خروجی SVG",
};

const DesignRoutePage = () => {
  return (
    <>
      <DesignPage />
      <DesignScripts />
    </>
  );
};

export default DesignRoutePage;