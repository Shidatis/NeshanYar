import PricingPage from "@/modules/dashboard/pricing/PricingPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "قیمت‌گذاری",
};

const Pricing = () => {
    return (
            <PricingPage />
    );
}

export default Pricing;