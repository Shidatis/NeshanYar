"use client";

import { IconClose, IconHamburgerMenu } from "icons";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { LeftSheet } from "st/components/Modal";
import { useModal } from "st/hooks/useModal";
import { isNavItemActive, navItemLink, SidebarItems } from "./navItems";

const SITE_MENU_ID = "public-site-nav-drawer";

const HambugerMenu = () => {
  const pathname = usePathname();
  const { isOpen, setIsOpen, toggle } = useModal();

  const closeMenu = () => setIsOpen(false);

  return (
    <>
      <Button
        variant="outlined"
        color="ghost"
        shape="rounded"
        iconLeft={<IconHamburgerMenu aria-hidden />}
        aria-label="منو"
        aria-expanded={isOpen}
        aria-controls={SITE_MENU_ID}
        onPress={toggle}
      />
      <LeftSheet
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        dialogId={SITE_MENU_ID}
        modalName="منوی اصلی"
        modalClassName="w-full! max-w-full! p-0!"
        dialogClassName="from-surface-defaultWhite to-primary-50 bg-gradient-to-r flex flex-col"
      >
        <div className="p-24x flex justify-between">
          <Link href={AllTab.home.link} className="shrink-0" onClick={closeMenu}>
            <Image
              src="/images/Logotype.svg"
              alt="لوگو تابلویار"
              width={90}
              height={20}
              className="h-fit"
            />
          </Link>
          <Button
            color="ghost"
            shape="rounded"
            iconLeft={<IconClose aria-hidden />}
            aria-label="بستن منو"
            onPress={closeMenu}
          />
        </div>

        <nav className="p-24x gap-8x flex grow flex-col">
          {SidebarItems.map((item) => {
            const active = isNavItemActive(pathname, item.path);
            const className = navItemLink({
              isActive: active,
              isDisabled: item.disabled ?? false,
              className: [
                "w-full transition-[color,transform,background-color,border-color,box-shadow]",
                active
                  ? "bg-surface-brandSubtle border-border-brand shadow-[0_6px_20px_-8px_color-mix(in_srgb,var(--color-primary-500)_45%,transparent)]"
                  : "active:bg-surface-brandSubtle active:border-border-brandSubtle active:shadow-sm",
              ],
            });

            if (item.disabled) {
              return (
                <span
                  key={item.path}
                  className={className}
                  aria-disabled="true"
                >
                  <span className="relative z-10">{item.label}</span>
                </span>
              );
            }

            return (
              <Link
                key={item.path}
                href={item.path}
                className={className}
                aria-current={active ? "page" : undefined}
                onClick={closeMenu}
              >
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-24x gap-8x flex flex-col">
          <Link href={AllTab.enterPlatform.link} onClick={closeMenu}>
            <Button variant="outlined" className="w-full">
              {AllTab.enterPlatform.label}
            </Button>
          </Link>
        </div>

        <div className="relative aspect-square w-full overflow-hidden">
          <Image
            src="/images/public/hamburger-image.webp"
            alt=""
            fill
            sizes="100vw"
            fetchPriority="low"
            className="object-cover"
          />
        </div>
      </LeftSheet>
    </>
  );
};

export default HambugerMenu;
