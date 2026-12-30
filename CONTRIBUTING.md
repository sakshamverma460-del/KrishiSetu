# Contributing to KrishiSetu

Start with [local setup](README.md#local-development). Pick one workflow, such as booking a slot, and trace it from the React page to the API route and database fields.

## Find unfinished work

From the repository root, list placeholders in the application code.

```sh
git grep -n TODO -- frontend/src backend
```

Create a branch from the latest `main`. Keep each pull request focused on one change so reviewers can test it independently.

## Check your change

- For frontend changes, run `npm run build` in `frontend/` and exercise the affected page in a browser.
- For backend changes, run `node --check backend/server.js` from the root and repeat for each changed JavaScript file. Syntax checks alone cannot verify route behavior.
- For database changes, use a disposable local database and synthetic farmer records. Document any new columns and how to roll back the change.
- Run `git diff --cached --check` and inspect `git diff --cached` before committing. Keep credentials, personal records and local environment files out of the diff.

## Open a pull request

Explain what changed, how to reproduce the result and which checks passed. If an unfinished module blocks a check, include the failure and the affected path. Request a second review for authentication, payment or data handling changes.
