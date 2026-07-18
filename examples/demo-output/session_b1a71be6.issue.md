# Checkout layout overflows on compact screen

## Summary

Checkout action bar overflows on 390px wide screens.

## Steps to Reproduce

1. Open checkout with three cart items.
2. Rotate from landscape back to portrait.
3. Tap the coupon field and dismiss keyboard.

## Expected Result

Primary action remains visible and aligned.

## Actual Result

The action bar clips below the safe area.

## Environment

- Platform: android
- OS: Android 15
- App: 2.8.4-internal
- Screen: 390x844
- Timezone: Asia/Shanghai
- Locale: en-US

## Evidence Attachments

- session_b1a71be6-screen-1.png (screenshot, original)
- session_b1a71be6-screen-2-redacted.png (screenshot, redacted)

## Privacy Boundary

BugPocket Relay exports a local evidence package only. It does not upload data automatically.
