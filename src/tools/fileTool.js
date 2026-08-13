const path = require('path');
const fs = require('fs').promises;

class FileTool {
  constructor(baseDir = path.join(process.cwd(), 'projects')) {
    this.baseDir = path.resolve(baseDir);
  }

  _getSafePath(relPath) {
    const resolvedPath = path.resolve(this.baseDir, relPath);
    const normalizedBase = path.resolve(this.baseDir) + path.sep;
    if (!resolvedPath.startsWith(normalizedBase) && resolvedPath !== path.resolve(this.baseDir)) {
      throw new Error(`Security Exception: Access denied outside sandbox directory (${relPath})`);
    }
    return resolvedPath;
  }

  async writeFile(relPath, content) {
    const safePath = this._getSafePath(relPath);
    await fs.mkdir(path.dirname(safePath), { recursive: true });
    await fs.writeFile(safePath, content, 'utf8');
    return safePath;
  }

  async readFile(relPath) {
    const safePath = this._getSafePath(relPath);
    return await fs.readFile(safePath, 'utf8');
  }

  async exists(relPath) {
    try {
      const safePath = this._getSafePath(relPath);
      await fs.access(safePath);
      return true;
    } catch {
      return false;
    }
  }
}

module.exports = FileTool;
