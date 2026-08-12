import { BaseAgent } from './baseAgent.js';

export class ArchitectAgent extends BaseAgent {
  constructor(router) {
    super("Architect Agent", "ARCHITECT", "You are the Lead Architect. Decompose software requests into concrete plans.", router);
  }
  async planTask(goal) {
    return await this.run({ prompt: `Decompose this engineering goal:\n\n${goal}` });
  }
}

export class CodingAgent extends BaseAgent {
  constructor(router) {
    super("Coding Agent", "CODING", "You are the Senior Engineer. Implement clean JavaScript code.", router);
  }
  async implement(spec) {
    return await this.run({ prompt: `Write clean code or steps for spec:\n\n${spec}` });
  }
}
