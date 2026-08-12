import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export class ExecutionTool {
  async runCommand(command) {
    try {
      const { stdout } = await execPromise(command, { timeout: 10000 });
      return { success: true, stdout: stdout.trim() };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
}
