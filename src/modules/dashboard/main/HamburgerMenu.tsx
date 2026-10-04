"use client";

import { IconHamburgerMenu } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import MobileNavDrawer from "./MobileNavDrawer";

const HamburgerMenu = () => {
  const [isOpen, setIsOpen] = useState(false);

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
      <MobileNavDrawer isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};

export default HamburgerMenu;
