# CommitSmith

Compose clear Conventional Commit messages with a live preview and lightweight validation. Build the message locally, then copy it into your Git workflow.

**[Open CommitSmith](https://ka2410.github.io/Solving/projects/commitsmith/)**

## Supported types
feat, fix, docs, style, refactor, perf, test, build, ci, chore, and revert.

The builder supports optional scopes, breaking-change markers, body text, and issue references. It validates the subject and scope but does not inspect your Git repository or enforce every commit policy used by every team.

## Privacy
All message composition happens in your browser. Nothing is uploaded or saved.

## Development
Run tests: node --test projects/commitsmith/tests/commit.test.js

## Reference
- Conventional Commits 1.0.0: https://www.conventionalcommits.org/en/v1.0.0/

## License
MIT. See LICENSE.
