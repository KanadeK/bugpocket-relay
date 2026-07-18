# Privacy and Security

BugPocket Relay is local-first. It does not automatically upload screenshots, notes, metadata, or ZIP packages.

## Captured Data

The MVP captures:

- Screenshot, video, and audio attachment records supplied by the tester.
- Text or voice-note transcripts supplied by the tester.
- Platform, OS version, app version, screen dimensions, timezone, and locale.

It does not capture:

- Cookies or browser storage.
- Passwords, tokens, or API keys.
- Keystrokes, background network traffic, or full device logs.
- Contacts, location, advertising identifiers, or account data.

## Redaction

PNG redaction writes black RGBA pixels into selected rectangles before export. Unit tests verify the modified pixel values.

## Export Boundary

Exports are local ZIP files with:

- `issue.md`
- `manifest.json`
- `attachments/*`

The project does not create a GitHub Issue or call a tracker API in v0.1.0.

## Secret Checks

Before export, Markdown and JSON text are scanned for common token-like patterns such as GitHub tokens, Slack tokens, AWS access keys, and explicit password or token assignments.

## Sample Data

Samples are generated synthetic sessions and PNGs. They do not include real users, real screenshots, private app data, or third-party copyrighted assets.
