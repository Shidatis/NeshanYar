"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { NavItemConfig } from "st/constants/Sidebar";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import NotificationBell from "@/modules/dashboard/notifications/NotificationBell";
import AccountMenu from "./AccountMenu";
import WalletMenu from "@/modules/dashboard/wallet/WalletMenu";
import AppearanceSettingsButton from "./AppearanceSettingsButton";
import DashboardSearch from "./DashboardSearch";
import HamburgerMenu from "./HamburgerMenu";
import { IconUser } from "icons";
import Button from "st/components/Button";
import { useUserStore } from "st/store/user";
import { getHourInTehran, toJalali } from "st/utils/utils";
import { getRoleLabel } from "@/modules/dashboard/workspace/workspace.types";
import UserProfileModal from "@/components/modals/UserProfileModal";

const NotificationsPanel = dynamic(
  () => import("@/modules/dashboard/notifications/NotificationsPanel"),
  {
    ssr: false,
  },
);

const getGreeting = (hour: number) => {
  if (hour >= 5 && hour < 11) return "صبح بخیر";
  if (hour >= 11 && hour < 16) return "ظهر بخیر";
  if (hour >= 16 && hour < 20) return "عصر بخیر";
  return "شب بخیر";
};

const SCROLL_SHADOW_THRESHOLD = 8;
const SCROLLED_CLASS = "is-scrolled";

type DashboardHeaderProps = {
  navItems?: NavItemConfig[];
  showGreeting?: boolean;
  showSearch?: boolean;
  showWorkspace?: boolean;
  showNotifications?: boolean;
};

const DashboardHeader = ({
  navItems,
  showGreeting = true,
  showSearch = true,
  showWorkspace = true,
  showNotifications = true,
}: DashboardHeaderProps) => {
  const { user } = useUserStore();
  const headerRef = useRef<HTMLElement>(null);
  const notificationsRef = useModalRef();
  const profileRef = useModalRef();
  const imageSrc = user?.avatarUrl ?? "/images/Avatar.png";
  const firstName = user?.fullName?.split(" ")?.[0];
  const workspaceRole = user?.activeWorkspace?.role;
  const role = workspaceRole ? getRoleLabel(workspaceRole) : null;

  const [now, setNow] = useState(() => new Date());
  const greeting = getGreeting(getHourInTehran(now));
  const description = "در مدیریت کسب‌وکارتان همراه شما هستیم.";
  const today = toJalali(now.getTime(), true, true).date;

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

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

  const notificationButton = showNotifications ? (
    <NotificationBell onPress={() => notificationsRef.current.open()} />
  ) : null;

  return (
    <>
      <header
        ref={headerRef}
        className="
          gap-8x bg-surface-defaultWhite p-16x
          md:gap-x-16x md:gap-y-12x md:border-border-subtle xl:gap-8x
          [&.is-scrolled]:border-border-subtle
          sticky top-0
          z-40 flex
          w-full
          items-center

          justify-between
          border-b
          border-transparent
          motion-safe:transition-[box-shadow,border-color]
          motion-safe:duration-200
          md:grid
          md:grid-cols-[minmax(0,1fr)_auto]
          md:grid-rows-[auto_auto]

          md:items-center
          md:justify-normal
          xl:grid-cols-[minmax(0,1fr)_minmax(12rem,20rem)_auto]

          xl:grid-rows-[auto]
          [&.is-scrolled]:shadow-xs
        "
      >
        <div
          className="
            gap-8x flex min-w-0 items-center
            md:col-start-1 md:row-start-1
            xl:col-start-1 xl:row-start-1
          "
        >
          <Link
            href={AllTab.home.link}
            aria-label="صفحه اصلی تابلویار"
            className="focus-visible:ring-primary-500 shrink-0 rounded-4r outline-none focus-visible:ring-2 md:hidden"
          >
            <Image
              src="/images/Logotype.svg"
              alt="لوگو تابلویار"
              width={80}
              height={40}
              className="aspect-[2/1] h-7 w-auto"
            />
          </Link>

          {showGreeting ? (
            <>
              <button
                type="button"
                aria-label="باز کردن پروفایل کاربری"
                onClick={() => profileRef.current.open()}
                className="focus-visible:ring-primary-500 relative hidden size-12 shrink-0 cursor-pointer overflow-hidden rounded-full outline-none focus-visible:ring-2 md:block"
              >
                <Image
                  src={imageSrc}
                  alt="profile"
                  className="object-cover"
                  fill
                />
              </button>

              <div className="gap-4x flex min-w-0 flex-col">
                <h6 className="heading-b6 truncate" suppressHydrationWarning>
                  {greeting}، {firstName}{" "}
                  {role ? (
                    <span className="body-xs font-normal">( {role} )</span>
                  ) : null}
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
            </>
          ) : null}
        </div>

        <div className="gap-8x flex shrink-0 items-center md:hidden">
          {notificationButton}
          <HamburgerMenu items={navItems} />
        </div>

        <div
          className="
            gap-8x hidden items-center justify-end
            md:col-start-2 md:row-start-1
            md:flex
            xl:hidden
          "
        >
          <AppearanceSettingsButton />
          {notificationButton}
        </div>

        {showSearch ? (
          <DashboardSearch
            className="
              hidden min-w-0
              md:col-start-1 md:row-start-2 md:flex
              xl:col-start-2 xl:row-start-1
              xl:ms-0 xl:w-auto
              xl:max-w-80 xl:min-w-48
              xl:flex-1
            "
          />
        ) : null}

        <div
          className="
            gap-8x hidden items-center justify-end
            md:col-start-2 md:row-start-2
            md:flex
            xl:col-start-3 xl:row-start-1
            xl:justify-start
          "
        >
          <WalletMenu />
          {showWorkspace ? <AccountMenu /> : null}
          <div className="gap-8x hidden items-center xl:flex">
            <AppearanceSettingsButton />
            {notificationButton}
          </div>
          <Button
            color="primary"
            shape="rounded"
            iconLeft={<IconUser />}
            aria-label="باز کردن پروفایل کاربری"
            onPress={() => profileRef.current.open()}
          />
        </div>
      </header>

      {showNotifications ? <NotificationsPanel ref={notificationsRef} /> : null}
      <UserProfileModal ref={profileRef} />
    </>
  );
};

export default DashboardHeader;
