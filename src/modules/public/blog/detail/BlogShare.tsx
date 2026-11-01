"use client";

import Button from "st/components/Button";
import { useToast } from "st/hooks/useToast";

const copyText = async (value: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  throw new Error("Clipboard unavailable");
};

const BlogShare = () => {
  const { showToast } = useToast();

  const copyLink = async () => {
    try {
      await copyText(window.location.href);
      showToast({ content: "لینک مقاله کپی شد", type: "success" });
    } catch {
      showToast({ content: "کپی لینک مقاله انجام نشد", type: "error" });
    }
  };

  return (
    <div className="border-border-subtle bg-surface-defaultWhite rounded-16r gap-12x p-16x flex flex-col border">
      <h2 className="heading-6 text-font-default">اشتراک‌گذاری مقاله</h2>
      <div className="gap-8x grid grid-cols-2">
        <Button variant="outlined" color="ghost" onPress={copyLink}>
          کپی لینک مقاله
        </Button>
        <Button variant="outlined" color="ghost" onPress={() => window.print()}>
          چاپ مقاله
        </Button>
      </div>
    </div>
  );
};

export default BlogShare;