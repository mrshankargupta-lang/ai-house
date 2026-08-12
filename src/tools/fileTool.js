import fs from 'fs/promises';
import path from 'path';

export class FileTool {
  constructor(baseDir = process.cwd()) { this.baseDir = baseDir; }
  async writeFile(relPath, content) {
    const fullPath = path.join(this.baseDir, relPath);
    await fs.writeFile(fullPath, content, 'utf8');
    return fullPath;
  }
  async readFile(relPath) {
    try {
      const fullPath = path.join(this.baseDir, relPath);
      return await fs.readFile(fullPath, 'utf8');
    } catch {
      return null;
    }
  }
}
