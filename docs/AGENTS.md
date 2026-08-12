# Architecture Specification
- Provider Abstraction Layer: Unified interface for LLM calls (/src/providers/)
- Agent Registry: Role definitions & permissions (/src/agents/)
- Task Engine: State machine (/src/tasks/)
- Shared Project State: Living files in /docs
"@ | Out-File -FilePath (Join-Path C:\Users\DELL\ai-house\docs "ARCHITECTURE.md") -Encoding utf8 -Force

# Create AGENTS.md
@"
# Agent Registry
1. **Architect Agent:** System design, boundary checking, task decomposition.
2. **Coding Agent:** Feature implementation, refactoring.
3. **Review/QA Agent:** Verification, syntax checking, test runner.
