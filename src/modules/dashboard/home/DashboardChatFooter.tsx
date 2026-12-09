"use client";
import { IconDialog } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { useUserStore } from "st/store/user";

const DashboardChatFooter = () => {
  const router = useRouter();
  const unreadConversationCount =
    useUserStore((s) => s.user?.unreadConversationCount) ?? 0;

  return (
    <footer className="sticky bottom-0 z-50 flex justify-end bg-transparent px-16x py-12x md:px-0">
      <span className="relative inline-flex">
        <Button
          variant="default"
          color="secondary"
          size="lg"
          shape="rounded"
          iconLeft={<IconDialog />}
          onPress={() => router.push("/dashboard/chat")}
        >
          گفتگو‌ها
        </Button>
        {unreadConversationCount > 0 && (
          <span
            aria-hidden="true"
            className="body-xs text-font-accent border-border-accent bg-surface-accentSubtle pointer-events-none absolute -start-1 -top-4 flex size-7 items-center justify-center rounded-full border-2 leading-none font-bold"
          >
            {unreadConversationCount}
          </span>
        )}
      </span>
    </footer>
  );
};

export default DashboardChatFooter;
