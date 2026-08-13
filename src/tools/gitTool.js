class GitTool {
  constructor(allowRemotePush = false) {
    this.allowRemotePush = allowRemotePush;
  }

  async syncToGithub() {
    if (!this.allowRemotePush) {
      return { success: false, message: 'Remote Git push disabled per local safety policy.' };
    }
    return { success: true, message: 'Push simulated.' };
  }
}

module.exports = GitTool;
