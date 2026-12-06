import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "st/lib/api";
import { uploadVoiceFile } from "./uploadVoice";

vi.mock("st/lib/api", () => ({ api: vi.fn() }));

const uploaded = {
  key: "chat/voice.webm",
  url: "https://example.test/voice.webm",
  originalName: "voice.webm",
  mimeType: "audio/webm",
  size: 5,
};

describe("voice upload", () => {
  beforeEach(() => vi.resetAllMocks());

  it("uploads the recorded file as multipart and returns the server attachment", async () => {
    vi.mocked(api).mockResolvedValue({ data: uploaded });
    const file = new File(["audio"], "voice.webm", { type: "audio/webm" });
    expect(await uploadVoiceFile(file)).toEqual(uploaded);
    expect(api).toHaveBeenCalledWith("/upload/file", {
      method: "POST",
      body: expect.any(FormData),
    });
    const form = vi.mocked(api).mock.calls[0][1]!.body as FormData;
    const audio = form.get("file") as File;
    expect(audio.name).toBe(file.name);
    expect(audio.type).toBe(file.type);
    expect(await audio.text()).toBe("audio");
    expect(form.get("folder")).toBe("chat");
  });

  it("rejects incomplete upload responses", async () => {
    vi.mocked(api).mockResolvedValue({ data: { url: uploaded.url } });
    await expect(
      uploadVoiceFile(new File(["audio"], "voice.webm")),
    ).rejects.toThrow();
  });

  it("propagates upload failure so no message attachment is returned", async () => {
    vi.mocked(api).mockRejectedValue(new Error("Upload failed"));
    await expect(
      uploadVoiceFile(new File(["audio"], "voice.webm")),
    ).rejects.toThrow("Upload failed");
  });
});
