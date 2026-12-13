import BackToTop from "@/modules/public/BackToTop";
import Footer from "@/modules/public/main/footer/Footer";
import Navbar from "@/modules/public/main/navbar/Navbar";
import NotFoundPage from "@/modules/public/not-found/NotFoundPage";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col [--navbar-height:74px] lg:[--navbar-height:104px] lg:[--navbar-height-scrolled:72px]">
      <Navbar />
      <NotFoundPage />
      <Footer />
      <BackToTop />
    </div>
  );
}
