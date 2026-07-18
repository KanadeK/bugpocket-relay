# Contributing

Thanks for helping improve BugPocket Relay.

## Development

```bash
npm ci
npm run verify
```

Keep domain behavior in `src/domain` and adapter behavior in `src/storage`, `src/privacy`, or `app`.

## Pull Requests

- Include tests for behavior changes.
- Keep exports local-first unless a feature explicitly adds an optional adapter.
- Do not commit secrets, real customer data, private screenshots, or generated release artifacts.
- Do not add `Co-authored-by` trailers unless a real human contributor explicitly requests attribution.
