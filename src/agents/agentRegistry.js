import { ArchitectAgent, CodingAgent } from './concreteAgents.js';

export class AgentRegistry {
  constructor(router) {
    this.agents = new Map();
    const architect = new ArchitectAgent(router);
    const coding = new CodingAgent(router);
    this.agents.set(architect.role, architect);
    this.agents.set(coding.role, coding);
  }
  getAgent(role) { return this.agents.get(role); }
}
