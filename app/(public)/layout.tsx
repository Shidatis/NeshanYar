import Navbar from "@/modules/public/main/navbar/Navbar";
import ForceLightTheme, {
  FORCE_LIGHT_SCRIPT,
} from "@/modules/public/ForceLightTheme";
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
      <script dangerouslySetInnerHTML={{ __html: FORCE_LIGHT_SCRIPT }} />
      <ForceLightTheme />
      <Navbar />
      {children}
      <Footer />
      <BackToTop />
    </div>
  );
};

export default PublicLayout;
