import { BaseProvider } from './baseProvider.js';

export class OllamaProvider extends BaseProvider {
  constructor(baseUrl = "http://localhost:11434") {
    super("Ollama");
    this.baseUrl = baseUrl;
  }

  async isAvailable() {
    try {
      const res = await fetch(`${this.baseUrl}/api/tags`, { signal: AbortSignal.timeout(2000) });
      return res.ok;
    } catch {
      return false;
    }
  }

  async listModels() {
    try {
      const res = await fetch(`${this.baseUrl}/api/tags`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.models ? data.models.map(m => m.name) : [];
    } catch {
      return [];
    }
  }

  async generate({ prompt, model = "llama3", systemPrompt = "" }) {
    try {
      const res = await fetch(`${this.baseUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, prompt, system: systemPrompt, stream: false })
      });
      if (!res.ok) throw new Error(`Ollama Error: ${res.status}`);
      const data = await res.json();
      return { provider: this.name, model, text: data.response, raw: data };
    } catch (error) {
      return { provider: this.name, model, error: error.message };
    }
  }
}
