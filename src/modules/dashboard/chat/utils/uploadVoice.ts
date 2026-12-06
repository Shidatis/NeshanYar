import type { UploadedFileAttachment } from "st/components/Form/FileUpload/FileUploadProvider";
import { api } from "st/lib/api";

/** Upload recorded audio using the same multipart contract as chat file attachments. */
export async function uploadVoiceFile(
  file: File,
): Promise<UploadedFileAttachment> {
  const formData = new FormData();
  formData.append("file", file, file.name);
  formData.append("folder", "chat");

  const response = await api<{ data?: UploadedFileAttachment }>(
    "/upload/file",
    {
      method: "POST",
      body: formData,
    },
  );
  const uploaded = response.data;
  if (!uploaded?.key || !uploaded.url) {
    throw new Error("اطلاعات فایل آپلودشده دریافت نشد.");
  }

  return {
    key: uploaded.key,
    url: uploaded.url,
    originalName: uploaded.originalName || file.name,
    mimeType: uploaded.mimeType || file.type,
    size: uploaded.size ?? file.size,
  };
}
