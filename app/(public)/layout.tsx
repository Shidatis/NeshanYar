import Navbar from "@/modules/public/main/navbar/Navbar";
import ForceLightTheme, {
  FORCE_LIGHT_SCRIPT,
} from "@/modules/public/ForceLightTheme";
import React from "react";

const PublicLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div className="flex min-h-svh flex-col [--navbar-height:76px] lg:[--navbar-height:104px]">
      <script dangerouslySetInnerHTML={{ __html: FORCE_LIGHT_SCRIPT }} />
      <ForceLightTheme />
      <Navbar />
      {children}
    </div>
  );
};

export default PublicLayout;
