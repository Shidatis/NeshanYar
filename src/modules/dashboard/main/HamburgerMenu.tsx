"use client";

import { IconHamburgerMenu } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import type { NavItemConfig } from "st/constants/Sidebar";
import MobileNavDrawer from "./MobileNavDrawer";

const HamburgerMenu = ({ items }: { items?: NavItemConfig[] }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        iconLeft={<IconHamburgerMenu />}
        shape="rounded"
        className="md:hidden"
        variant="outlined"
        aria-label="باز کردن منو"
        onPress={() => setIsOpen(true)}
      />
      <MobileNavDrawer isOpen={isOpen} onOpenChange={setIsOpen} items={items} />
    </>
  );
};

export default HamburgerMenu;
