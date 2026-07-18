# Competitor Scan

Date: 2026-07-18

GitHub identity checked before scan:

- `gh auth status`: logged in to `KanadeK`
- `gh api user --jq '{login: .login, id: .id}'`: `{"id":121669563,"login":"KanadeK"}`

## GitHub Search Attempt

Required `gh search repos` commands were attempted for:

- Exact project name: `BugPocket Relay`
- Exact slug: `bugpocket-relay`
- Keywords: `mobile bug report QA screenshot device metadata github issue`

GitHub returned API rate-limit HTTP 403 responses for repository search on 2026-07-18 UTC. Because the target `KanadeK/bugpocket-relay` repository did not exist when checked with `gh repo view`, the project kept the `bugpocket-relay` slug. The search should be retried before publishing if the API limit has reset.

## Web Search Fallback

The following adjacent projects and products were sampled from public web search results.

| Name                             | URL                                                                                             | Stars | Recent update                    | Main function                                                  | Overlap                                    | Difference                                                                   |
| -------------------------------- | ----------------------------------------------------------------------------------------------- | ----: | -------------------------------- | -------------------------------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------- |
| Bug Report Recorder              | https://bugreportrecorder.app/                                                                  |   n/a | 2026 App Store/web pages         | iOS screen recording to structured reports                     | Mobile recording, steps, metadata          | App Store product, not a local open-source Expo evidence pack                |
| Bug Report Screenshot            | https://chromewebstore.google.com/detail/bug-report-screenshot/kleppmddhociichkndjonklbjmepgkop |   n/a | 2026-05-10                       | Browser screenshot, errors, network failures, Markdown and ZIP | Local ZIP and GitHub markdown              | Browser extension, not mobile QA session capture                             |
| clip.qa                          | https://clip.qa/                                                                                |   n/a | 2026 web page                    | Phone screen recording to AI-generated bug reports             | Mobile recording, metadata, tracker export | SaaS/AI flow, while BugPocket Relay is deterministic local export            |
| BugScreen                        | https://www.bugscreen.app/                                                                      |   n/a | 2026 web page                    | Screenshot-triggered mobile SDK filing to trackers             | Mobile screenshots, metadata, redaction    | Requires SDK and uploads to tracker, unlike local-only package review        |
| Shakebug                         | https://www.shakebug.com/mobile-app-bug-reporting                                               |   n/a | 2026 web page                    | Shake-triggered bug reports, logs, screenshots, video          | Mobile screenshots, metadata, narration    | SaaS/SDK reporting with logs and ticket upload                               |
| BugDrop                          | https://bugdrop.dev/use-cases/screenshot-feedback-widget                                        |   n/a | 2026 web page                    | Web screenshot feedback widget to GitHub Issues                | Redaction, GitHub-native output            | Web widget, not mobile Expo evidence sessions                                |
| BugShot                          | https://bugshot.co.uk/                                                                          |   n/a | 2026 web page                    | Screenshot-to-ticket analysis and tracker filing               | Screenshot to structured Markdown          | Web widget with automated upload integrations                                |
| Maxisnap                         | https://maxisnap.com/for/open-source-maintainers/                                               |   n/a | 2026 web page                    | Screenshot capture and Markdown auto-copy                      | GitHub Issue screenshot workflow           | Screenshot host and clipboard tool, not multi-attachment mobile evidence ZIP |
| Android Issue Reporter           | https://softono.com/software/android-issue-reporter                                             |   119 | 7 months noted by directory page | Android library for opening GitHub issues                      | In-app GitHub issue reporting              | Android Java library, direct issue creation, no local ZIP export             |
| React Native issue labeling docs | https://reactnative.dev/contributing/labeling-github-issues                                     |   n/a | 2025-09-12                       | Issue triage labeling documentation                            | GitHub issue workflow context              | Documentation, not a capture/export tool                                     |

## Decision

Public repository sampling did not find an active public project with the exact `BugPocket Relay` name or `bugpocket-relay` slug, and no sampled adjacent tool overlaps more than roughly 70 percent with this MVP. The project keeps the original name and slug.

Differentiation is tightened around:

- Local-only evidence package export.
- Pixel-level screenshot redaction before export.
- Deterministic offline sample sessions and tests.
- Expo React Native plus Web demo, without tracker upload.
