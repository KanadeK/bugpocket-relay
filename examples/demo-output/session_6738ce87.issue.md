# Offline sync conflict drops edited note

## Summary

Offline note edits are lost after conflict resolution.

## Steps to Reproduce

1. Disable network before editing a saved note.
2. Change note text and reconnect.
3. Retry sync from the banner.

## Expected Result

The conflict dialog preserves the local edit.

## Actual Result

Server text wins without a merge prompt.

## Environment

- Platform: android
- OS: Android 15
- App: 2.8.4-internal
- Screen: 390x844
- Timezone: Asia/Shanghai
- Locale: en-US

## Evidence Attachments

- session_6738ce87-screen-1.png (screenshot, original)
- session_6738ce87-screen-2-redacted.png (screenshot, redacted)

## Privacy Boundary

BugPocket Relay exports a local evidence package only. It does not upload data automatically.
