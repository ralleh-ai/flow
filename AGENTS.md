# Repository standards

These rules apply to humans and agents working on Flow. Update this file when the workflow changes. Use [HANDOFF.md](HANDOFF.md) for dated release state and [dev/README.md](dev/README.md) for tool and test commands.

## Before changing anything

- Confirm the repository root, `origin`, current branch, working-tree status, and `git worktree list`. Identify who owns any existing edits, branches, and worktrees before touching them.
- Check current GitHub `main` and any relevant PR or release. Start new work from a verified upstream commit. When a fetch fails, record the last verified SHA and the limitation. Treat a local snapshot or cached `origin/main` as a local baseline, and reconcile it with the real upstream history before publishing.
- Use one short-lived branch per change, such as `fix/<topic>`, `docs/<topic>`, `feat/<topic>`, or `release/<version>`. Keep `main` as the integration branch. Use the existing clean worktree when possible. Create a sibling worktree only when isolation is needed, and record its path, branch, purpose, and base SHA.

## Files and folders

| Path | Purpose |
| --- | --- |
| `.claude/skills/flow/` | Published skill source, scripts, reference material, and bundled examples and unit tests |
| `docs/` | Repo documentation and curated showcase assets referenced by it |
| `dev/` | Authoring tools, release tooling, browser and loader tests, and evaluations |
| `deliverables/`, `dev/release-result.json` | Ignored outputs from the release builder |
| System temporary directory or an explicitly chosen scratch directory | Disposable prototypes, logs, captures, test dependencies, and experiment output |

- Track intentional source, docs, fixtures, and showcase assets. Keep secrets, credentials, dependency installs, caches, raw logs, and disposable outputs outside tracked paths. Preserve the existing dependency-free distribution and LF normalization in `.gitattributes`.
- Use `.gitignore` for shared generated paths, `.git/info/exclude` for individual checkout clutter, and `git check-ignore -v -- <path>` to confirm a rule. Prefer narrow patterns and review what they hide. Adding an ignore rule does not untrack a committed file. If a secret was committed, flag it for rotation and coordinate any history cleanup separately.
- Keep one authoritative copy of each document or implementation. Update user-facing docs and tests with the behavior they describe. Stage explicit paths and inspect `git diff --cached` before committing. Keep unrelated formatting, generated files, and other people's edits out of the change.

## Windows and PowerShell

- Read status and resolve literal absolute target paths before filesystem mutations. Use `-LiteralPath` for existing paths. Verify that every resolved target is inside the intended writable directory before moving or deleting recursively. Keep path selection and filesystem actions in one shell.
- Check `$LASTEXITCODE` immediately after each dependent native command such as `git`, `node`, `tar`, or `gh`. Stop that sequence on failure. Use structured arguments or an explicit notes file for multiline text. Keep paths and credentials out of constructed command strings.
- Preserve dirty work. Avoid broad cleanup, `git clean`, `git reset --hard`, force-pushes, and automated stashing. If recovery or history rewriting is genuinely needed, identify the exact target and preserve the affected work before seeking approval.

## Pull requests and verification

1. Review the scoped diff against the intended base. Run the relevant tests and `git diff --check`. For visible behavior, verify the affected browser scenario. Record what ran, what was blocked, and why.
2. Push only the named branch. On a non-fast-forward rejection, inspect both histories before choosing the recovery. Fast-forward when there are no local-only commits. When both sides have work, preserve both and use the branch's agreed merge or rebase workflow. Leave deleted remote branches deleted unless there is a current reason to republish one. Avoid `git push --all`.
3. Open one focused PR against `main`. Include the change, the reason, exact validation commands and results, and any rollout or compatibility impact. Keep it in draft while required work is pending. Merge after the required checks and appropriate review, and revalidate any changes introduced during integration.
4. Verify the merged SHA on `main`. Remove task-owned, clean worktrees and merged branches when finished. Use `git worktree remove` and `git branch -d` without force. Keep unfinished or user-owned work intact, and record any branches, worktrees, or outputs intentionally retained.

## Releases and downstream updates

1. When a release is requested, add the dated version entry to `CHANGELOG.md` through a PR. After merge, verify the intended upstream `main` SHA and proposed tag. Build from a clean checkout of that exact SHA.
2. Run `node dev/release.mjs X.Y.Z --with-browser --with-claude`. Use the builder's `deliverables/flow.tar.gz`, checksum, and archive round-trip result. A missing release suite blocks publication. Keep test setup and commands in [dev/README.md](dev/README.md).
3. Publish the new tag at the verified SHA and attach the tested archive to its GitHub Release. Use a notes file for release notes. Verify the published tag, Latest status when intended, the asset name, and the SHA-256 of the downloaded asset. Leave published tags and assets intact. Correct a bad release with a new version or an explicitly approved recovery.
4. Update downstream installs from the verified release when in scope. Verify the effective installed version and lint a bundled example. Record any pending downstream update or personal skill that shadows a vendored copy in the handoff. Clean up task-owned release output and report the PR, SHA, release, and any remaining blockers.
