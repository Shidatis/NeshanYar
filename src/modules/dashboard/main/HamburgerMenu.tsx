"use client";

import { IconHamburgerMenu } from "icons";
import Button from "st/components/Button";

const HamburgerMenu = () => {
  return (
    <>
      <Button
        iconLeft={<IconHamburgerMenu />}
        color="ghost"
        shape="rounded"
        className="md:hidden"
        variant="outlined"
      />
    </>
  );
};

export default HamburgerMenu;
