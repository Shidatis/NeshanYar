import { renderToStaticMarkup } from "react-dom/server";
import { useForm } from "react-hook-form";
import { describe, it, expect, vi } from "vitest";
import Composer from "./Composer";
import ChatSidebar from "./ChatSidebar";
import Bubble from "./Bubble";
import AssistantQuota from "./AssistantQuota";

it("displays the personal assistant quota as reported by the server", () => {
  const html = renderToStaticMarkup(
    <AssistantQuota quota={{ used: 0, limit: 2000000, remaining: 2000000 }} />,
  );
  expect(html).toContain("مصرف 0 از 2,000,000 توکن");
  expect(html).toContain("2,000,000 توکن باقی‌مانده");
});

function TestComposer({ busy = false }: { busy?: boolean }) {
  const methods = useForm({ defaultValues: { draft: "پیام آزمایشی" } });
  return (
    <Composer
      methods={methods}
      busy={busy}
      locked={false}
      files={[]}
      setFiles={vi.fn()}
      stop={vi.fn()}
      send={vi.fn()}
      allowed={() => true}
      error={vi.fn()}
    />
  );
}
describe("assistant controls", () => {
  it("renders a multiline RTL draft, attachment, recording and send controls", () => {
    const html = renderToStaticMarkup(<TestComposer />);
    expect(html).toMatch(/<textarea[^>]*dir="rtl"[^>]*>پیام آزمایشی/);
    expect(html).toContain('type="file"');
    expect(html).toContain('aria-label="ضبط صدا"');
    expect(html).toContain('type="submit"');
    const busy = renderToStaticMarkup(<TestComposer busy />);
    expect(busy).toContain("توقف");
    expect(busy).not.toContain('type="submit"');
  });
  it("keeps pinned threads and their actions", () => {
    const chat = {
      id: "1",
      title: "نمونه",
      model: "gpt-5.6-luna",
      effort: "none",
      updatedAt: new Date().toISOString(),
      pinned: true,
    };
    const html = renderToStaticMarkup(
      <ChatSidebar
        chats={[chat]}
        chatId={chat.id}
        side
        busy={false}
        locked={false}
        open={vi.fn()}
        change={vi.fn()}
        remove={vi.fn()}
        onSearch={vi.fn()}
        hasNextPage={false}
        fetchNextPage={vi.fn()}
        isFetchingNextPage={false}
        isLoading={false}
      />,
    );
    for (const value of [
      "نمونه",
      "پین‌شده‌ها",
      "برداشتن پین",
      "حذف",
      "جستجو در گفتگوها",
    ])
      expect(html).toContain(value);
    expect(html).not.toContain("تغییر نام");
  });
  it("offers separate copy controls for code and the whole response", () => {
    const html = renderToStaticMarkup(
      <Bubble
        message={{
          model: "gpt-5.6-luna",
          role: "assistant",
          text: "~~~js\nconst x = 1;\n~~~",
          files: [],
        }}
        disabled={false}
        locked={false}
        edit={vi.fn()}
        retry={vi.fn()}
      />,
    );
    for (const value of ["کپی کد", "کپی", "تولید مجدد"])
      expect(html).toContain('aria-label="' + value + '"');
  });
});
