import { checkLimit, fail, send } from "./_lib.js";
const env = (k, d = "") => process.env[k] || d;
export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Metode tidak diizinkan." });
  try {
    checkLimit(req, "text", Number(env("DAILY_TEXT_LIMIT", "12")));
    const { prompt, provider = "openai", quality = "standard" } = req.body || {};
    if (typeof prompt !== "string" || prompt.length < 20 || prompt.length > 30000) return send(res, 400, { error: "Instruksi worksheet tidak valid atau terlalu panjang." });

    let result;
    if (provider === "openai") {
      const key = env("OPENAI_API_KEY"); if (!key) return send(res, 503, { error: "OPENAI_API_KEY belum diatur di server." });
      const r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: env("OPENAI_TEXT_MODEL", "gpt-4.1-mini"), input: [{ role: "user", content: [{ type: "input_text", text: prompt }] }], text: { format: { type: "json_object" } } }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error?.message || "OpenAI gagal memproses permintaan.");
      result = j.output?.flatMap(x => x.content || []).find(x => x.type === "output_text")?.text;
    } else if (provider === "gemini") {
      const key = env("GEMINI_API_KEY"); if (!key) return send(res, 503, { error: "GEMINI_API_KEY belum diatur di server." });
      const model = env("GEMINI_TEXT_MODEL", "gemini-2.5-flash");
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: quality === "high" ? 0.8 : 0.6 } }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error?.message || "Gemini gagal memproses permintaan.");
      result = j.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
    } else return send(res, 400, { error: "Penyedia AI tidak dikenal." });
    if (!result) throw new Error("Model tidak mengembalikan konten worksheet.");
    return send(res, 200, { result });
  } catch (e) { return fail(res, e); }
}
