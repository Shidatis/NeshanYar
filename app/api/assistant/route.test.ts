import { describe, it, expect, vi, afterEach } from "vitest";
import { models } from "./localModels";
import { POST } from "./route";
import {
  readReply,
  storageKey,
  memoryKey,
} from "@/modules/dashboard/assistant/chat";
const request = (
  origin = "http://localhost:3000",
  model = models[0],
  effort = "medium",
  memory: string[] = [],
  text = "Reply with OK only",
) => {
  const body = JSON.stringify({
    model,
    effort,
    memory,
    messages: [{ role: "user", text, files: [] }],
  });
  return new Request("http://localhost:3000/api/assistant", {
    method: "POST",
    headers: {
      host: "localhost:3000",
      origin,
      "content-length": String(body.length),
    },
    body,
  });
};
afterEach(() => vi.unstubAllEnvs());
describe("personal assistant", () => {
  it("isolates accounts and workspaces", () =>
    expect(
      new Set([
        storageKey("a", "b"),
        storageKey("b", "b"),
        storageKey("a", "c"),
      ]).size,
    ).toBe(3));
  it("blocks production and foreign origins", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect((await POST(request())).status).toBe(403);
    vi.stubEnv("NODE_ENV", "development");
    expect((await POST(request("https://example.com"))).status).toBe(403);
  });
  it("does not fall back to the shared key", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("OPENAI_API_KEY", "shared-test-key");
    vi.stubEnv("OPENAI_API_AI_MODEL_KEY", " ");
    expect((await POST(request())).status).toBe(503);
  });
  it("rejects arbitrary models", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("OPENAI_API_AI_MODEL_KEY", "test");
    expect((await POST(request(undefined, "unknown"))).status).toBe(400);
  });
  it("validates effort and forwards the selected level", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("OPENAI_API_AI_MODEL_KEY", "test");
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(""));
    try {
      expect(
        (await POST(request(undefined, "gpt-6.2-sol", "none"))).status,
      ).toBe(400);
      expect(
        (await POST(request(undefined, "gpt-6-luna", "unknown"))).status,
      ).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
      await POST(request(undefined, "gpt-6.3-astra", "high"));
      expect(
        JSON.parse(String(fetchMock.mock.lastCall![1].body)),
      ).toMatchObject({
        model: "gpt-6.3-astra",
        reasoning: { effort: "high" },
      });
    } finally {
      fetchMock.mockRestore();
    }
  });
  it("separates personal memory by account and workspace", () => {
    const keys = [
      storageKey("a", "1"),
      storageKey("b", "1"),
      storageKey("a", "2"),
    ];
    expect(new Set([...keys, ...keys.map(memoryKey)]).size).toBe(6);
  });
  it("uses only the updated facts and supports forgetting", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("OPENAI_API_AI_MODEL_KEY", "test");
    const mock = vi.spyOn(globalThis, "fetch");
    try {
      for (const facts of [["تابلوساز است"], []]) {
        mock
          .mockResolvedValueOnce(
            Response.json({
              status: "completed",
              output: [
                {
                  type: "message",
                  content: [{ text: JSON.stringify({ facts }) }],
                },
              ],
            }),
          )
          .mockResolvedValueOnce(new Response(""));
        const response = await POST(
          request(undefined, models[0], "none", ["old fact"], "new message"),
        );
        expect(
          JSON.parse(
            Buffer.from(
              response.headers.get("X-Assistant-Memory")!,
              "base64",
            ).toString(),
          ),
        ).toEqual(facts);
        const { input } = JSON.parse(String(mock.mock.lastCall![1].body));
        expect(input).toHaveLength(facts.length + 1);
        expect(JSON.stringify(input)).not.toContain("old fact");
        if (facts.length)
          expect(JSON.parse(input[0].content[0].text)).toEqual({
            savedFacts: facts,
          });
      }
    } finally {
      mock.mockRestore();
    }
  });
  it("reads text and images from streamed events", async () => {
    const events = [
      { type: "response.output_text.delta", delta: "سلام" },
      {
        type: "response.output_item.done",
        item: { type: "image_generation_call", result: "AA==" },
      },
      { type: "response.completed" },
    ];
    const update = vi.fn();
    await readReply(
      new Response(
        events.map((e) => "data: " + JSON.stringify(e) + "\n\n").join(""),
      ),
      update,
      models[0],
    );
    expect(update.mock.lastCall?.[0]).toMatchObject({
      text: "سلام",
      files: [{ url: "data:image/png;base64,AA==" }],
    });
  });
  it.runIf(process.env.ASSISTANT_MEMORY_TEST === "1")(
    "remembers an occupation across fresh conversations and forgets it",
    async () => {
      vi.stubEnv("NODE_ENV", "development");
      let memory: string[] = [];
      async function turn(text: string) {
        const response = await POST(
          request(undefined, models[0], "none", memory, text),
        );
        expect(response.status).toBe(200);
        const encoded = response.headers.get("X-Assistant-Memory")!;
        expect(encoded).not.toBe("unavailable");
        memory = JSON.parse(Buffer.from(encoded, "base64").toString());
        let output = "";
        await readReply(response, (m) => (output = m.text), models[0]);
        return output;
      }
      await turn("من تابلوساز هستم.");
      expect(memory.length).toBeGreaterThan(0);
      expect(await turn("شغل من چیست؟")).toContain("تابلو");
      await turn("شغل من را از حافظه ات پاک کن.");
      expect(memory).toEqual([]);
    },
    90000,
  );
  it.runIf(process.env.ASSISTANT_LIVE_TEST === "1")(
    "checks real OpenAI response",
    async () => {
      vi.stubEnv("NODE_ENV", "development");
      const response = await POST(request());
      if (!response.ok) throw Error(await response.text());
      let output = "";
      await readReply(response, (m) => (output = m.text), models[0]);
      expect(output).toContain("OK");
    },
    60000,
  );
});
