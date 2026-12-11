import { checkLimit, fail, send } from "./_lib.js";
const env = (k, d = "") => process.env[k] || d;
export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Metode tidak diizinkan." });
  try {
    checkLimit(req, "image", Number(env("DAILY_IMAGE_LIMIT", "4")));
    const { prompt, provider = "openai", theme = "", age = "", style = "" } = req.body || {};
    if (typeof prompt !== "string" || prompt.length < 8 || prompt.length > 5000) return send(res, 400, { error: "Prompt ilustrasi tidak valid." });

    let image, mimeType = "image/png";
    if (provider === "openai") {
      const key = env("OPENAI_API_KEY"); if (!key) return send(res, 503, { error: "OPENAI_API_KEY belum diatur di server." });
      const model = env("OPENAI_IMAGE_MODEL", "gpt-image-1");
      const r = await fetch("https://api.openai.com/v1/images/generations", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, prompt: `${prompt}. Educational worksheet illustration for ${age}, topic ${theme}, style ${style}. Clean composition, age-appropriate, no text, no logos.`, size: "1024x1024", output_format: "png" }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error?.message || "OpenAI gagal membuat ilustrasi."); image = j.data?.[0]?.b64_json;
    } else if (provider === "gemini") {
      const key = env("GEMINI_API_KEY"); if (!key) return send(res, 503, { error: "GEMINI_API_KEY belum diatur di server." });
      const model = env("GEMINI_IMAGE_MODEL", "gemini-2.0-flash-preview-image-generation");
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: `${prompt}. Educational worksheet illustration for ${age}, topic ${theme}, style ${style}. Clean composition, age-appropriate, no text, no logos.` }] }], generationConfig: { responseModalities: ["TEXT", "IMAGE"] } }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error?.message || "Gemini gagal membuat ilustrasi.");
      const part = j.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data); image = part?.inlineData?.data; mimeType = part?.inlineData?.mimeType || mimeType;
    } else return send(res, 400, { error: "Penyedia AI tidak dikenal." });
    if (!image) throw new Error("Model tidak mengembalikan gambar. Periksa model dan akses API pada akun penyedia.");
    return send(res, 200, { image, mimeType });
  } catch (e) { return fail(res, e); }
}
