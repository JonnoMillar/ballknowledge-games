# Coordinator setup

One coordinator session runs the plan. It decides, launches, and checks; it does not do the long work itself.

## Who is who

- **Coordinator** (Opus, started in the board-journey worktree). Holds the plan and the order. Reads HANDOFFs and diffs, not whole codebases. Starts sessions, merges and pushes when checks pass, archives a session once its branch is merged.
- **Art session** (`claude/zen-williamson-05e0e6`, hub-redesign). Owns `next-gen.md` and every Higgsfield generation. Jonno types the approval in this session, so generation never moves out of it.
- **Brainstorm session** (Krillion, voice notes). Not touched, not archived, not coordinated.
- **Task sessions**: one per piece of work, own worktree and branch, archived on merge.

## State lives in files, not chat

Each game's `HANDOFF.md` is the state (`games/<name>/HANDOFF.md`); the coordinator keeps its own plan in `games/journey/HANDOFF.md` "FINISH PLAN". A session that is cleared or archived loses nothing. `/clear` the coordinator at every stage gate, after the HANDOFF is updated and committed.

## Inline, subagent or new session

| Use | When |
|---|---|
| Inline | A handful of tool calls in one area (a link label, a one-file fix). Default. |
| Subagent | The result is needed this turn: search or read across many files (Haiku), a scoped self-contained edit with a named done-check (Sonnet), review or verification of finished work (Opus). Brief it fully; verify its output. |
| New session | Its own branch that ends in a merge; or needs Jonno to steer or approve (art, taste calls); or runs long. Never for testing or reviewing what a session just built. |

## Rules

- Two writers never touch the same files. One worktree per branch.
- A task session writes notes only in its game's `HANDOFF.md`, not root `HANDOFF.md` or `CLAUDE.md`.
- Brief = files or area, what done looks like, the check to run, where to write notes.
- Merge and push to `main` only after typecheck, `npm test` and the prod build are clean (see `CLAUDE.md`); report what shipped.
- Archive a session when its branch is merged; copy untracked files out first (archiving removes the worktree).
- Sessions started from here can use the coordinator's model or cheaper, so the coordinator stays on Opus and hands scoped work to Sonnet.
