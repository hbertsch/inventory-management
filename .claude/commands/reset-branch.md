---
description: Switch to main and delete previous branch
---

Switch back to main branch and delete the branch you were on, discarding all commits and changes. Also closes any upstream pull requests for the deleted branch.

Steps:
1. Check current branch with `git branch --show-current`
2. If already on main/master, inform user no reset needed
3. If on feature branch:
   - Store the branch name
   - Before anything destructive, show everything that would be lost or closed:
     - Commits: `git log main..HEAD --oneline`
     - Uncommitted changes: `git status --short`
     - Untracked files and directories that would be removed: `git clean -nd`
     - Open PRs for this branch: `mcp__github__list_pull_requests` (filter by head branch)
   - Ask for confirmation with `AskUserQuestion`. Stop here, without changing anything, unless the answer is yes
   - Close the listed PRs: `mcp__github__update_pull_request`
   - Switch to main: `git checkout main`
   - Delete the feature branch: `git branch -D <branch-name>`
   - Clean up working directory: `git reset --hard HEAD` to discard all tracked file changes
   - Remove untracked files: `git clean -fd` to remove untracked files and directories
   - Show result: `git status` and `git branch`

WARNING: Permanently deletes the feature branch, all its commits/changes, and closes upstream PRs. Also discards ALL working directory changes and removes untracked files.
