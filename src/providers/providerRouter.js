import { OllamaProvider } from './ollamaProvider.js';
import { GeminiProvider } from './geminiProvider.js';

export class ModelRouter {
  constructor() {
    this.providers = {
      ollama: new OllamaProvider(),
      gemini: new GeminiProvider()
    };
  }

  async getStatus() {
    const geminiOk = await this.providers.gemini.isAvailable();
    const ollamaOk = await this.providers.ollama.isAvailable();
    const ollamaModels = ollamaOk ? await this.providers.ollama.listModels() : [];
    
    return {
      ollama: { available: ollamaOk, models: ollamaModels },
      gemini: { available: geminiOk, models: ["gemini-2.5-flash", "gemini-2.5-pro"] }
    };
  }

  async query({ prompt, provider = "auto", model = null, systemPrompt = "" }) {
    const status = await this.getStatus();
    
    // Automatic Fallback Strategy: Prefer Gemini if healthy, otherwise fail over to local Ollama
    if (provider === "auto") {
      if (status.gemini.available) {
        const res = await this.providers.gemini.generate({ prompt, model: model || "gemini-2.5-flash", systemPrompt });
        if (!res.error) return res;
        console.log("[Router] Gemini failed. Falling back to local Ollama...");
      }
      if (status.ollama.available) {
        const defaultModel = status.ollama.models[0] || "llama3";
        return await this.providers.ollama.generate({ prompt, model: model || defaultModel, systemPrompt });
      }
      return { error: "No operational model provider available (Gemini invalid & Ollama offline)." };
    }

    if (provider === "gemini") {
      return await this.providers.gemini.generate({ prompt, model: model || "gemini-2.5-flash", systemPrompt });
    }
    if (provider === "ollama") {
      const defaultModel = status.ollama.models[0] || "llama3";
      return await this.providers.ollama.generate({ prompt, model: model || defaultModel, systemPrompt });
    }

    return { error: `Unknown provider ${provider}` };
  }
}
