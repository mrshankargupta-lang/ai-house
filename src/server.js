import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ModelRouter } from './providers/providerRouter.js';
import { TaskEngine, TaskState } from './tasks/taskEngine.js';
import { FileTool } from './tools/fileTool.js';
import { GitTool } from './tools/gitTool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = new ModelRouter();
const taskEngine = new TaskEngine();
const fileTool = new FileTool();
const gitTool = new GitTool();

let taskCounter = 500;
const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, '../public');

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/api/status') {
    const status = await router.getStatus();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(status));
  }

  if (req.method === 'GET' && req.url === '/api/tasks') {
    const tasks = taskEngine.getAllTasks();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(tasks));
  }

  if (req.method === 'POST' && req.url === '/api/execute') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
      try {
        const { goal } = JSON.parse(body);
        const taskId = `T-${taskCounter++}`;
        
        const task = taskEngine.createTask(taskId, goal, "BUILDER_AGENT");
        taskEngine.transition(taskId, TaskState.IN_PROGRESS, "Generating code with AI Model...");

        // 1. Generate solution via LLM Router
        const prompt = `You are an expert AI software developer. The user wants: "${goal}". 
Generate clean, functional code or file contents to fulfill this request. Return ONLY the code or content without extra markdown commentary if possible.`;

        const aiResponse = await router.query(prompt);
        const codeOutput = aiResponse.response || "// Generated output empty";

        // Sanitize file name based on goal
        const fileName = `build_${taskId.toLowerCase()}.txt`;

        // 2. Write output to disk
        const writtenPath = await fileTool.writeFile(fileName, codeOutput);

        // 3. Verify Readback
        taskEngine.transition(taskId, TaskState.TESTING, "Verifying file content on disk");
        const readBack = await fileTool.readFile(fileName);
        const isVerified = (readBack.length > 0 && readBack === codeOutput);

        let gitStatus = { log: "Skipped" };

        if (isVerified) {
          taskEngine.transition(taskId, TaskState.VERIFIED, "Verified! Syncing code to Git...");
          gitStatus = await gitTool.syncToGithub(`AI Build [${taskId}]: ${goal}`);
        } else {
          taskEngine.transition(taskId, TaskState.FAILED, "Verification failed");
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          taskId,
          goal,
          filePath: writtenPath,
          outputPreview: codeOutput.substring(0, 150) + "...",
          verified: isVerified,
          gitSync: gitStatus.log,
          finalState: isVerified ? TaskState.VERIFIED : TaskState.FAILED
        }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  let filePath = path.join(PUBLIC_DIR, req.url === '/' ? 'index.html' : req.url);
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
    } else {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`AI-HOUSE INTELLIGENT BUILD ENGINE RUNNING ON PORT ${PORT}`);
});
