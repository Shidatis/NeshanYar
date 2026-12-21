"use client";

import { useState } from "react";
import { api } from "st/lib/api";
import { useToast } from "st/hooks/useToast";

export function saveBlob(blob: Blob, fileName: string) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

/** GET a file (blob) through the api helper and save it in the browser. */
export function useDownloadFile(url: string, fileNameBase: string) {
  const { showToast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);

  const download = async () => {
    try {
      setIsDownloading(true);
      const blob = await api<Blob>(url, {
        method: "GET",
        responseType: "blob",
      });
      const extension = blob.type.includes("csv") ? "csv" : "xlsx";
      saveBlob(blob, `${fileNameBase}.${extension}`);
    } catch (err: any) {
      showToast({
        type: "error",
        content: err?.message || "خطا در دریافت فایل",
        hasClose: true,
        hasCopy: false,
        duration: 3000,
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return { download, isDownloading };
}
