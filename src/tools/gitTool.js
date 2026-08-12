import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class GitTool {
  constructor(baseDir = process.cwd()) {
    this.baseDir = baseDir;
  }

  async syncToGithub(commitMessage) {
    try {
      // Stage all modified and new files
      await execAsync('git add .', { cwd: this.baseDir });

      // Create commit
      const { stdout: commitLog } = await execAsync(`git commit -m "${commitMessage}"`, { cwd: this.baseDir });

      // Push to GitHub
      try {
        const { stdout: pushLog } = await execAsync('git push origin main', { cwd: this.baseDir });
        return { success: true, log: `Committed & Pushed to GitHub: ${commitMessage}` };
      } catch (pushErr) {
        // If remote doesn't exist yet or push fails, keep local commit intact
        return { success: true, log: `Committed locally (${commitMessage}). Note: Remote push skipped.` };
      }
    } catch (err) {
      if (err.message && err.message.includes("nothing to commit")) {
        return { success: true, log: "Local workspace clean, no new changes to commit." };
      }
      return { success: false, error: err.message };
    }
  }
}
