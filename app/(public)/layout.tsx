import Navbar from "@/modules/public/main/navbar/Navbar";
import React from "react";

const PublicLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div className="flex min-h-svh flex-col [--navbar-height:76px] lg:[--navbar-height:104px]">
      <Navbar />
      {children}
    </div>
  );
};

export default PublicLayout;
