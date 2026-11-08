import Navbar from "@/modules/public/main/navbar/Navbar";
import React from "react";
import Footer from "@/modules/public/main/footer/Footer";
import BackToTop from "@/modules/public/BackToTop";

const PublicLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div className="flex min-h-svh flex-col [--navbar-height:74px] lg:[--navbar-height:104px] lg:[--navbar-height-scrolled:72px]">
      <Navbar />
      {children}
      <Footer />
      <BackToTop />
    </div>
  );
};

export default PublicLayout;
