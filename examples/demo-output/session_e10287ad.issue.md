# Login failure after biometric retry

## Summary

Login fails after biometric retry on Android.

## Steps to Reproduce

1. Open the app from a cold start.
2. Enter the seeded QA account email.
3. Cancel biometric prompt, then retry password login.

## Expected Result

User reaches the dashboard.

## Actual Result

The spinner stays visible and the login button remains disabled.

## Environment

- Platform: android
- OS: Android 15
- App: 2.8.4-internal
- Screen: 390x844
- Timezone: Asia/Shanghai
- Locale: en-US

## Evidence Attachments

- session_e10287ad-screen-1.png (screenshot, original)
- session_e10287ad-screen-2-redacted.png (screenshot, redacted)

## Privacy Boundary

BugPocket Relay exports a local evidence package only. It does not upload data automatically.
