# Architecture

BugPocket Relay uses a domain-core and adapter boundary.

## Domain Core

`src/domain` contains TypeScript and Zod schemas for sessions, notes, attachments, redaction rectangles, device metadata, and organized reports. The core has no network dependency and is tested in Node.

Main flows:

1. `createSession` builds a validated local session.
2. `addNote` and `addAttachment` return immutable session updates.
3. `organizeReport` converts raw text or voice-note transcripts into structured issue fields.
4. `renderIssueMarkdown` writes the GitHub Issue body.
5. `exportIssuePackage` validates the session, scans text for secret-like strings, and creates a ZIP containing `issue.md`, `manifest.json`, and attachment bytes.

## Privacy Boundary

`src/privacy/pngRedaction.ts` performs byte-level PNG redaction. Tests read the resulting pixels to prove the covered area is blackened in the exported image, not only covered by a view layer.

`src/privacy/expoRedaction.ts` is the Expo adapter boundary for image manipulation. The current production redaction path uses the byte-level PNG module for deterministic local exports.

## Storage Adapters

`src/storage` defines a `SessionStore` interface and three adapters:

- `MemorySessionStore` for tests and deterministic E2E flows.
- `WebSessionStore` for Expo Web demos with localStorage.
- `SQLiteSessionStore` for native Expo runtime persistence through `expo-sqlite`.

## Interface

`app/index.tsx` is an Expo Router screen. It loads sample sessions, persists changes, adds notes, previews the organized issue, and exports the ZIP using the same domain exporter as the tests.

## Error Handling

Invalid sessions fail Zod validation before export. Secret-like values fail `assertNoSecrets`. Store adapters surface initialization and persistence errors to the UI status bar.
