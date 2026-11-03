"use client";

import Button from "st/components/Button";

const toFileName = (value: string) =>
  value.replace(/[#\\/:*?"<>|]/g, "").trim();

const PrViewPrintButton = ({ codeLabel }: { codeLabel: string }) => {
  const print = () => {
    const previousTitle = document.title;
    const fileName = toFileName(codeLabel);
    const restore = () => {
      document.title = previousTitle;
      window.removeEventListener("afterprint", restore);
    };
    if (fileName) document.title = fileName;
    window.addEventListener("afterprint", restore);
    window.print();
  };

  return (
    <Button
      variant="outlined"
      color="ghost"
      className="self-start print:hidden"
      onPress={print}
    >
      چاپ پیش‌فاکتور
    </Button>
  );
};

export default PrViewPrintButton;
