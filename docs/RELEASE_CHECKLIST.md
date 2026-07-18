# Release Checklist

Target: `v0.1.0`

## Local Gates

- `npm ci`
- `npm run lint`
- `npm run format:check`
- `npm run typecheck`
- `npm run test:coverage`
- `npm run test:e2e`
- `npm run build`
- `npm run package`
- `git diff --check`
- `git status --short`

## Identity Gates

- `gh auth status` must show `KanadeK`.
- `gh api user --jq '{login: .login, id: .id}'` must return login `KanadeK`.
- Local Git author and committer must be `KanadeK <121669563+KanadeK@users.noreply.github.com>`.
- No `Co-authored-by` trailers.
- No unrelated template remotes or histories.

## Artifact Gates

- `dist-release/bugpocket-relay-v0.1.0-demo.zip`
- `dist-release/bugpocket-relay-v0.1.0-web.zip`
- `dist-release/SHA256SUMS.txt`

## Remote Gates

- Public repository: `https://github.com/KanadeK/bugpocket-relay`
- Default branch: `main`
- Pages source: GitHub Actions artifact deployment
- Release tag: `v0.1.0`
- Release target SHA equals latest `main` SHA
- Contributors API lists only `KanadeK` for initial release
