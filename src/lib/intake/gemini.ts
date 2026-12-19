type GeminiResponse = {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    thoughtsTokenCount?: number;
  };
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Calls Gemini over plain HTTPS. Key and model come from the server environment only.
export async function callGemini(system: string, user: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model) throw new Error("Gemini is not configured (missing key or model)");

  const timeoutMs = Number(process.env.GEMINI_TIMEOUT_MS) || 15_000;
  const thinkingLevel = process.env.GEMINI_THINKING_LEVEL;

  const generationConfig: Record<string, unknown> = {
    temperature: 0,
    maxOutputTokens: 4000,
    responseMimeType: "application/json",
  };
  if (thinkingLevel) generationConfig.thinkingConfig = { thinkingLevel };

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig,
  });
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  // One deadline for both attempts, so the visitor never waits longer than timeoutMs.
  const signal = AbortSignal.timeout(timeoutMs);
  const started = Date.now();

  let res: Response | null = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body,
      signal,
    });
    // Retry once, and only for "overloaded". Quota errors (429) are not retried.
    if (res.status !== 503 || attempt === 2) break;
    console.log("intake: Gemini returned 503, retrying once");
    await sleep(1500);
  }
  if (!res) throw new Error("No response from Gemini");

  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    throw new Error(`Gemini returned ${res.status}: ${detail}`);
  }

  const data = (await res.json()) as GeminiResponse;
  console.log(
    `intake: ${model} answered in ${Date.now() - started} ms`,
    JSON.stringify(data.usageMetadata ?? {}),
  );

  const candidate = data.candidates?.[0];
  if (candidate?.finishReason === "MAX_TOKENS") {
    throw new Error("Gemini output was cut off (MAX_TOKENS). Thinking probably used the token budget.");
  }
  const text = (candidate?.content?.parts ?? []).map((p) => p.text ?? "").join("");
  if (!text) {
    throw new Error(
      `Empty Gemini response (finishReason: ${candidate?.finishReason ?? "none"}). Is GEMINI_MODEL a text model?`,
    );
  }
  return text;
}