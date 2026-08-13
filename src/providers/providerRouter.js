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
      gemini: { available: geminiOk, models: [] }
    };
  }

  async query(options) {
    let prompt = "";
    let systemPrompt = "";
    let model = "coder:latest";

    if (typeof options === 'string') {
      prompt = options;
    } else if (options && typeof options === 'object') {
      prompt = options.prompt || "";
      systemPrompt = options.systemPrompt || "";
      model = options.model || "coder:latest";
    }

    if (!prompt) {
      return { error: "Prompt parameter was missing or empty." };
    }

    const status = await this.getStatus();

    if (!status.ollama.available) {
      return { error: "Ollama provider is offline on 127.0.0.1:11434." };
    }

    return await this.providers.ollama.generate({
      prompt,
      model: model,
      systemPrompt
    });
  }
}
