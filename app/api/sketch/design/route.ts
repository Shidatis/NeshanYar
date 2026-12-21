import { designCostHeaders } from "@/modules/dashboard/sketch/ai/designCost";
import { DESIGN_INSTRUCTIONS } from "@/modules/dashboard/sketch/ai/buildDesignPrompt";

export async function POST(request: Request) {
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  if (
    process.env.NODE_ENV !== "development" ||
    !host ||
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
    ![`http://${host}`, `https://${host}`].includes(origin ?? "")
  )
    return new Response(null, { status: 403 });

  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key)
    return new Response("کلید OPENAI_API_KEY در محیط توسعه تنظیم نشده است.", {
      status: 503,
    });
  if (request.headers.get("content-type")?.split(";")[0] !== "text/plain")
    return new Response(null, { status: 415 });
  const brief = (await request.text()).trim();
  if (!brief || brief.length > 60000)
    return new Response(
      "درخواست خالی یا بیش از حد طولانی است. بخش کوچک‌تری را انتخاب کنید.",
      { status: 400 },
    );

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(90000)]),
      body: JSON.stringify({
        model: "gpt-6.1-terra",
        reasoning: { effort: "medium" },
        store: false,
        instructions: DESIGN_INSTRUCTIONS,
        input: brief,
        max_output_tokens: 8000,
      }),
    });
    if (!response.ok) {
      const message =
        response.status === 401
          ? "کلید OpenAI پذیرفته نشد."
          : response.status === 429
            ? "سقف مصرف یا تعداد درخواست‌های OpenAI پر شده است."
            : "OpenAI درخواست طراحی را نپذیرفت.";
      return new Response(message, { status: 502 });
    }
    const result = await response.json();
    const costHeaders = designCostHeaders(result);
    if (result.status === "completed") {
      for (const item of result.output ?? []) {
        if (item.type !== "message") continue;
        for (const part of item.content ?? []) {
          if (
            part.type === "output_text" &&
            typeof part.text === "string" &&
            part.text.trim()
          )
            return new Response(part.text, {
              headers: {
                "Content-Type": "text/plain; charset=utf-8",
                ...costHeaders,
                "Cache-Control": "no-store",
              },
            });
        }
      }
    }
    return new Response("طرح کامل تولید نشد. درخواست ساده‌تری بنویسید.", {
      headers: costHeaders,
      status: 502,
    });
  } catch {
    return new Response("اتصال به OpenAI برقرار نشد یا زمان پاسخ پایان یافت.", {
      status: 504,
    });
  }
}
