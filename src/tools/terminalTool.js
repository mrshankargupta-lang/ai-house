const { exec } = require('child_process');
const path = require('path');

class TerminalTool {
  constructor(allowedCommands = ['python', 'python3', 'py', 'node']) {
    this.allowedCommands = allowedCommands;
    this.blockedKeywords = ['del', 'rmdir', 'format', 'shutdown', 'powershell', 'cmd', 'git push', 'curl', 'wget', 'Invoke-WebRequest'];
  }

  isCommandAllowed(command) {
    const trimmed = command.trim().toLowerCase();
    for (const blocked of this.blockedKeywords) {
      if (trimmed.includes(blocked)) return false;
    }
    const binary = trimmed.split(' ')[0];
    return this.allowedCommands.some(cmd => binary === cmd || binary.endsWith(path.sep + cmd) || binary.endsWith('/' + cmd));
  }

  async runCommand(command, cwd, timeoutMs = 15000) {
    if (!this.isCommandAllowed(command)) {
      return { success: false, stdout: '', stderr: `Security Exception: Command "${command}" violates execution policy.`, exitCode: 126 };
    }
    return new Promise((resolve) => {
      exec(command, { cwd, timeout: timeoutMs }, (error, stdout, stderr) => {
        resolve({
          success: !error,
          stdout: stdout || '',
          stderr: stderr || (error ? error.message : ''),
          exitCode: error ? (error.code || 1) : 0
        });
      });
    });
  }
}

module.exports = TerminalTool;
