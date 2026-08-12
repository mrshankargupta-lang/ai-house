import { BaseProvider } from './baseProvider.js';

export class GeminiProvider extends BaseProvider {
  constructor(apiKey = process.env.GEMINI_API_KEY) {
    super("Gemini");
    this.apiKey = apiKey;
  }

  async isAvailable() {
    if (!this.apiKey || this.apiKey === "YOUR_GEMINI_API_KEY_HERE") return false;
    try {
      // Live ping to test key validity
      const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${this.apiKey}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      return res.ok;
    } catch {
      return false;
    }
  }

  async generate({ prompt, model = "gemini-2.5-flash", systemPrompt = "" }) {
    if (!this.apiKey) {
      return { provider: this.name, model, error: "GEMINI_API_KEY missing." };
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.apiKey}`;
    const contents = [];
    if (systemPrompt) {
      contents.push({ role: "user", parts: [{ text: `[System Instruction]: ${systemPrompt}` }] });
    }
    contents.push({ role: "user", parts: [{ text: prompt }] });

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents })
      });
      if (!res.ok) {
        throw new Error(`Gemini Error HTTP ${res.status}`);
      }
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return { provider: this.name, model, text, raw: data };
    } catch (error) {
      return { provider: this.name, model, error: error.message };
    }
  }
}
