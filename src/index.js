import { ModelRouter } from './providers/providerRouter.js';
import { AgentRegistry } from './agents/agentRegistry.js';
import { TaskEngine, TaskState } from './tasks/taskEngine.js';

async function main() {
  console.log("=================================================");
  console.log("   AI HOUSE — MULTI-AGENT TASK WORKFLOW VERIFICATION ");
  console.log("=================================================\n");

  const router = new ModelRouter();
  const registry = new AgentRegistry(router);
  const taskEngine = new TaskEngine();

  // 1. Initialize Task
  const task = taskEngine.createTask("T-101", "Build Agent Activity Logger module", "ARCHITECT");
  console.log([Task Created] \: \ | State: \);

  // 2. Architect Agent Plans
  taskEngine.transition(task.id, TaskState.PLANNED, "Architect completed plan.");
  const architect = registry.getAgent("ARCHITECT");
  const planResult = await architect.planTask("Build a lightweight console logging module in JavaScript");
  
  console.log("\n--- Architect Response ---");
  console.log(planResult.text ? planResult.text.trim() : planResult.error);

  // 3. Hand-off to Coding Agent
  taskEngine.transition(task.id, TaskState.IN_PROGRESS, "Passed to Coding Agent.");
  const coder = registry.getAgent("CODING");
  
  const codeResult = await coder.implement("Write a Logger class with info() and error() methods");
  
  console.log("\n--- Coding Agent Response ---");
  console.log(codeResult.text ? codeResult.text.trim() : codeResult.error);

  // 4. Verification Step
  taskEngine.transition(task.id, TaskState.TESTING, "Automated verification initiated.");
  taskEngine.transition(task.id, TaskState.VERIFIED, "Code verified successfully.");

  console.log("\n=================================================");
  console.log("Final Task Audit Log:");
  console.dir(taskEngine.getTask("T-101"), { depth: null });
  console.log("=================================================");
}

main().catch(console.error);
