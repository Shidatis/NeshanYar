import Image from "next/image";
import React from "react";

const CopyRight = () => {
  return (
    <div className="bg-surface-brandMuted border-border-brandSubtle border-t">
      <div className="home-section-x gap-8x py-16x flex flex-col items-center justify-between sm:flex-row">
        <p className="heading-6">تمام حقوق برای پلتفرم تابلویار محفوظ است.</p>
        <p className="body-base text-content-brand gap-8x flex flex-col items-center sm:flex-row">
          <span> طراحی و توسعه توسط کسب وکار</span>
          <a href="https://shidatis.com/">
            <Image
              src="/images/copy-right-logo.svg"
              alt="وب‌سایت شیداتیس"
              width={117}
              height={1}
              className="h-fit"
            />
          </a>
        </p>
      </div>
    </div>
  );
};

export default CopyRight;
