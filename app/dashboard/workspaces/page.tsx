import WorkspacesPage from "@/modules/dashboard/workspace/WorkspacesPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "مدیریت میزکارها",
};

const Page = () => {
  return <WorkspacesPage />;
};

export default Page;
