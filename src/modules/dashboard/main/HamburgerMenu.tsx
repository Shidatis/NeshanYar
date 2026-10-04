"use client";

import { IconClose, IconHamburgerMenu } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import { LeftSheet } from "st/components/Modal";
import { SidebarNavGroup, SidebarNavItem } from "st/components/Navigation";
import { UserNavConfig } from "st/constants/Sidebar";
import type { TabKey } from "st/constants/tabular";

const HamburgerMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedKey: TabKey = "dashboard";

  return (
    <>
      <Button
        iconLeft={<IconHamburgerMenu />}
        color="ghost"
        shape="rounded"
        className="md:hidden"
        variant="outlined"
        aria-label="باز کردن منو"
        onPress={() => setIsOpen(true)}
      />
      <LeftSheet
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        isDismissable
        modalName="منوی اصلی"
        modalClassName="bg-surface-defaultWhite max-w-[min(85%,320px)]"
      >
        <div className="gap-16x flex h-full flex-col">
          <div className="gap-8x flex items-center justify-between">
            <div className="gap-2x flex flex-col">
              <h6 className="heading-b6">عنوان برند</h6>
              <p className="body-xs text-font-neutral">
                مسیر روشن کسب و کار شما
              </p>
            </div>
            <Button
              iconLeft={<IconClose />}
              color="ghost"
              shape="rounded"
              aria-label="بستن منو"
              onPress={() => setIsOpen(false)}
            />
          </div>
          <nav
            aria-label="ناوبری موبایل"
            className="min-h-0 flex-1 overflow-y-auto"
          >
            <ul className="gap-12x flex flex-col">
              {UserNavConfig.map((item) => (
                <li key={item.key}>
                  {item.children?.length ? (
                    <SidebarNavGroup
                      item={item}
                      selectedKey={selectedKey}
                      collapsed={false}
                      onNavigate={() => setIsOpen(false)}
                    />
                  ) : (
                    <SidebarNavItem
                      itemKey={item.key}
                      icon={item.icon}
                      selected={item.key === selectedKey}
                      collapsed={false}
                      onNavigate={() => setIsOpen(false)}
                    />
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </LeftSheet>
    </>
  );
};

export default HamburgerMenu;
