"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Button from "st/components/Button";
import BrandSwitcher from "st/components/BrandSwitcher";
import { IconBell } from "icons";
import AccountMenu from "./AccountMenu";
import DashboardSearch from "./DashboardSearch";
import HamburgerMenu from "./HamburgerMenu";
import { useUserStore } from "st/store/user";
import { toJalali } from "st/utils/utils";

const SCROLL_SHADOW_THRESHOLD = 8;
const SCROLLED_CLASS = "is-scrolled";

const DashboardHeader = () => {
  const { user } = useUserStore();
  const headerRef = useRef<HTMLElement>(null);
  const imageSrc = "/images/Avatar.png";
  const firstName = user?.fullName?.split(" ")?.[0];
  const role = "مدیر کارگاه";
  const description = "این خلاصه وضعیت کسب‌وکار شماست.";
  const [today] = useState(() => toJalali(Date.now(), true, true).date);

  useEffect(() => {
    const headerEl = headerRef.current;
    const scrollEl = document.querySelector<HTMLElement>(
      "[data-dashboard-scroll]",
    );
    if (!headerEl || !scrollEl) return;

    let scrolled = false;
    const onScroll = () => {
      const next = scrollEl.scrollTop > SCROLL_SHADOW_THRESHOLD;
      if (next === scrolled) return;
      scrolled = next;
      headerEl.classList.toggle(SCROLLED_CLASS, next);
    };

    onScroll();
    scrollEl.addEventListener("scroll", onScroll, { passive: true });
    return () => scrollEl.removeEventListener("scroll", onScroll);
  }, []);

  const notificationButton = (
    <Button
      iconLeft={<IconBell />}
      color="ghost"
      aria-label="notification"
      shape="rounded"
    />
  );

  return (
    <header
      ref={headerRef}
      className="bg-surface-defaultWhite p-16x gap-8x md:gap-x-16x md:gap-y-12x md:border-border-subtle xl:gap-8x sticky top-0 z-40 flex w-full items-center justify-between border-b border-transparent transition-[box-shadow,border-color] duration-200 md:grid md:grid-cols-[1fr_auto] md:border-border-subtle xl:flex [&.is-scrolled]:border-border-subtle [&.is-scrolled]:shadow-sm"
    >
      <div className="gap-8x flex min-w-0 items-center xl:shrink-0">
        <div className="relative hidden size-12 shrink-0 rounded-full md:block">
          <Image src={imageSrc} alt="profile" className="object-cover" fill />
        </div>
        <div className="gap-4x flex min-w-0 flex-col">
          <h6 className="heading-b6 truncate">
            صبح بخیر، {firstName}{" "}
            <span className="body-xs font-normal">( {role} )</span>
          </h6>
          <p className="body-base text-font-neutral hidden truncate md:block">
            {description}
          </p>
          <p className="body-base text-font-default gap-4x flex items-center md:hidden">
            <span className="bg-success-500 size-2 shrink-0 rounded-full" />
            تاریخ امروز:
            <span suppressHydrationWarning>{today}</span>
          </p>
        </div>
      </div>

      <div className="gap-8x flex shrink-0 items-center md:hidden">
        {notificationButton}
        <HamburgerMenu />
      </div>

      <BrandSwitcher className="hidden md:flex md:justify-self-end xl:order-last" />
      <DashboardSearch className="hidden md:flex xl:ms-auto xl:w-auto xl:max-w-80 xl:min-w-48 xl:flex-1" />
      <div className="gap-8x hidden items-center md:flex">
        {notificationButton}
        <AccountMenu />
      </div>
    </header>
  );
};

export default DashboardHeader;
