"use client";
import Image from "next/image";
import Button from "st/components/Button";
import BrandSwitcher from "st/components/BrandSwitcher";
import { IconBell } from "icons";
import AccountMenu from "./AccountMenu";
import HamburgerMenu from "./HamburgerMenu";
import { useUserStore } from "st/store/user";

const DashboardHeader = () => {
  const { user } = useUserStore();
  const imageSrc = "/images/Avatar.png";
  const firstName = user?.fullName?.split(" ")?.[0];
  const role = "مدیر کارگاه";
  const description = "این خلاصه وضعیت کسب‌وکار شماست.";

  return (
    <div className="md:p-16x md:gap-16x lg:gap-8x border-border-subtle sticky top-0 z-40 flex w-full flex-col justify-between border-b md:bg-surface-defaultWhite lg:flex-row lg:items-center">
      <div className="pt-32x pb-16x px-20x gap-8x bg-surface-brandSubtle flex w-full items-center justify-between md:bg-transparent md:p-0">
        <div className="gap-8x flex items-center">
          <div className="relative flex h-[48px] w-[48px] rounded-full">
            <Image src={imageSrc} alt="profile" className="object-cover" fill />
          </div>
          <div className="gap-4x flex flex-col">
            <div className="gap-4x flex items-center">
              <h6 className="heading-b6">صبح بخیر،{firstName}</h6>
              <span className="body-xs">({role})</span>
            </div>
            <p className="body-base text-font-neutral">{description}</p>
          </div>
        </div>
        <div className="gap-8x flex items-center md:hidden">
          <BrandSwitcher />
          <HamburgerMenu />
        </div>
      </div>
      <div className="gap-8x hidden items-center md:flex">
        <BrandSwitcher />
        <Button
          iconLeft={<IconBell />}
          color="ghost"
          aria-label="notification"
          shape="rounded"
        />
        <AccountMenu />
      </div>
    </div>
  );
};

export default DashboardHeader;