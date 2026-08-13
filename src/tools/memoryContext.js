import fs from 'fs';
import path from 'path';

export class MemoryContextManager {
  constructor(docsDir = path.join(process.cwd(), 'docs')) {
    this.docsDir = docsDir;
  }

  readMemory() {
    const tasksFile = path.join(this.docsDir, 'TASKS.md');
    const handoffFile = path.join(this.docsDir, 'HANDOFF.md');
    return {
      tasks: fs.existsSync(tasksFile) ? fs.readFileSync(tasksFile, 'utf8') : '',
      handoff: fs.existsSync(handoffFile) ? fs.readFileSync(handoffFile, 'utf8') : ''
    };
  }

  async getProjectContext() {
    return this.readMemory();
  }
}

export default MemoryContextManager;
