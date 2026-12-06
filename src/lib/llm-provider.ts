export type ModelProvider = "groq" | "gemini";
type CallOptions = { kind: ModelProvider; key: string; model: string; prompt: string; fetcher?: typeof fetch; groqResponseFormat?: object; reasoningEffort?: string };

export async function callModelJson({ kind, key, model, prompt, fetcher = fetch, groqResponseFormat = { type: "json_object" }, reasoningEffort }: CallOptions): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const url = kind === "groq" ? "https://api.groq.com/openai/v1/chat/completions" : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const body = kind === "groq"
      ? { model, messages: [{ role: "user", content: prompt }], response_format: groqResponseFormat, ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {}), temperature: 0 }
      : { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0 } };
    const response = await fetcher(url, { method: "POST", headers: { "Content-Type": "application/json", ...(kind === "groq" ? { Authorization: `Bearer ${key}` } : { "x-goog-api-key": key }) }, body: JSON.stringify(body), signal: controller.signal });
    if (!response.ok) throw new Error(`Provider status ${response.status}`);
    const data = await response.json();
    const output = kind === "groq" ? data.choices?.[0]?.message?.content : data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof output !== "string") throw new Error("Provider returned no JSON text");
    return output;
  } finally { clearTimeout(timer); }
}
