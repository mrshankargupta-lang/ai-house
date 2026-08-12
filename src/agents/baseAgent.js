export class BaseAgent {
  constructor(name, role, systemPrompt, router) {
    this.name = name;
    this.role = role;
    this.systemPrompt = systemPrompt;
    this.router = router;
  }
  async run({ prompt, provider = "auto", model = null }) {
    return await this.router.query({ prompt, systemPrompt: this.systemPrompt, provider, model });
  }
}
