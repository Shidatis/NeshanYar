import Image from "next/image";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { IconCopy, IconRefresh, IconPen } from "icons";
import type { Message } from "./chat";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import { useRef, useState, type ReactNode } from "react";
import { useToast } from "st/hooks/useToast";

function CopyButton({
  title,
  getText,
}: {
  title: string;
  getText: () => string;
}) {
  const { showToast } = useToast();
  async function copy() {
    const value = getText();
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      showToast({ type: "success", content: "کپی شد", duration: 2000 });
    } catch {
      showToast({ type: "error", content: "کپی ممکن نیست", duration: 2000 });
    }
  }
  return (
    <Button
      variant="outlined"
      color="ghost"
      size="sm"
      iconOnly
      icon={<IconCopy width={16} height={16} color="" />}
      aria-label={title}
      title={title}
      onPress={() => void copy()}
    />
  );
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const code = useRef<HTMLPreElement>(null);
  return (
    <div dir="ltr">
      <CopyButton
        title="کپی کد"
        getText={() => code.current?.textContent ?? ""}
      />
      <pre
        className="bg-surface-inverse text-font-inverse rounded-12r p-16x my-8x overflow-auto"
        ref={code}
      >
        {children}
      </pre>
    </div>
  );
}

function ImagePreview({ url, name }: { url: string; name: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Button
      color="ghost"
      className="h-auto max-w-full border-0 bg-transparent p-0 md:p-0 [&_span]:max-w-full"
      aria-label="بزرگ‌نمایی"
      aria-pressed={expanded}
      onPress={() => setExpanded((value) => !value)}
      icon={
        <Image
          unoptimized
          width={768}
          height={768}
          alt={name}
          src={url}
          className={cn(
            "rounded-12r w-full object-contain",
            !expanded && "max-h-[350px]",
          )}
        />
      }
    />
  );
}
export default function Bubble({
  message,
  modelLabel,
  edit,
  retry,
  disabled,
  locked,
}: {
  message: Message;
  modelLabel?: string;
  edit: () => void;
  retry?: () => void;
  disabled: boolean;
  locked: boolean;
}) {
  const mine = message.role === "user";
  return (
    <article
      className={cn("mb-20x wrap-anywhere", mine && "w-fit max-w-[85%]")}
    >
      <div
        dir="auto"
        className={cn(
          "body-base [&_a]:text-font-brand [&_a]:underline",
          mine
            ? "bg-surface-brandSubtle rounded-16r rounded-es-4r px-16x py-12x whitespace-pre-wrap"
            : "[&_h1]:heading-b4 [&_h2]:heading-b5 [&_h3]:heading-b6 [&_h4]:heading-b6 [&_h5]:heading-b6 [&_h6]:heading-b6 [&_ul]:ps-24x [&_ol]:ps-24x [&_p]:my-8x [&_table]:my-8x [&_td]:border-border-default [&_td]:p-8x [&_th]:border-border-default [&_th]:p-8x overflow-x-auto [&_ol]:list-decimal [&_td]:border [&_th]:border [&_ul]:list-disc",
        )}
      >
        {mine ? (
          message.text
        ) : (
          <Markdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{
              img: ({ alt }) => <span>{alt}</span>,
              pre: CodeBlock,
            }}
          >
            {message.text}
          </Markdown>
        )}
        {message.files.map((file, i) => (
          <div key={i}>
            {file.url.startsWith("data:image/") && (
              <ImagePreview url={file.url} name={file.name} />
            )}
            <a download={file.name} href={file.url}>
              {file.name} ↓
            </a>
          </div>
        ))}
      </div>
      <div className="text-font-neutral body-xs mt-1 flex items-center gap-1">
        {!mine && <span dir="ltr">{modelLabel ?? message.model}</span>}
        {message.text && (
          <CopyButton title="کپی" getText={() => message.text} />
        )}
        {mine && (
          <Button
            color="ghost"
            variant="outlined"
            size="sm"
            iconOnly
            icon={<IconPen width={16} height={16} />}
            planLocked={locked}
            planFeature="aiModel"
            isDisabled={disabled}
            title="ویرایش"
            aria-label="ویرایش"
            onPress={edit}
          />
        )}
        {retry && (
          <Button
            color="ghost"
            variant="outlined"
            size="sm"
            iconOnly
            icon={<IconRefresh width={16} height={16} />}
            planLocked={locked}
            planFeature="aiModel"
            isDisabled={disabled}
            title="تولید مجدد"
            aria-label="تولید مجدد"
            onPress={retry}
          />
        )}
      </div>
    </article>
  );
}
