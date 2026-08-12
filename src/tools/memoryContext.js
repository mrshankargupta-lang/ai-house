import { FileTool } from './fileTool.js';

export class MemoryContextManager {
  constructor() { this.fileTool = new FileTool(); }
  async getProjectContext() {
    const tasks = await this.fileTool.readFile('docs/TASKS.md');
    const handoff = await this.fileTool.readFile('docs/HANDOFF.md');
    return `=== LIVING MEMORY ===\nTASKS:\n${tasks}\n\nHANDOFF:\n${handoff}\n===================`;
  }
}
