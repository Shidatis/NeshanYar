import { useState } from "react";

interface IuseCopy {
  content: string;
}

export const useCopy = ({ content }: IuseCopy) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      navigator.clipboard.writeText
    ) {
      navigator.clipboard
        .writeText(content)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1000);
        })
        .catch(() => {
          console.warn("Clipboard write failed");
        });
    } else {
      console.warn(
        "Clipboard API is not available. Falling back to execCommand.",
      );

      const textarea = document.createElement("textarea");
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 1000);
      } catch {
        console.warn("Fallback copy failed");
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return { copied, handleCopy };
};
