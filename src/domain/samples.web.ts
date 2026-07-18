import { fixedClock } from './clock';
import { addAttachment, addNote, createSession } from './sessionBuilder';
import { BugSession, DeviceMetadata } from './types';

const device: DeviceMetadata = {
  platform: 'android',
  osVersion: 'Android 15',
  appVersion: '2.8.4-internal',
  screenWidth: 390,
  screenHeight: 844,
  timezone: 'Asia/Shanghai',
  locale: 'en-US'
};

const originalPng = decodeBase64(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4AWMQKMv7DwADggH0DTgcxQAAAABJRU5ErkJggg=='
);
const redactedPng = decodeBase64(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4AWMAgv8AAQQBAP8H9UQAAAAASUVORK5CYII='
);

function decodeBase64(value: string): Uint8Array {
  const binary = globalThis.atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function buildSession(title: string, seed: number, notes: string[]): BugSession {
  const clock = fixedClock(`2026-01-0${seed}T10:00:00.000Z`);
  let session = createSession(title, device, clock);
  for (const note of notes) {
    session = addNote(session, 'text', note, clock);
  }
  session = addAttachment(
    session,
    {
      kind: 'screenshot',
      filename: `${session.id}-screen-1.png`,
      mimeType: 'image/png',
      bytes: originalPng
    },
    clock
  );
  session = addAttachment(
    session,
    {
      kind: 'screenshot',
      filename: `${session.id}-screen-2-redacted.png`,
      mimeType: 'image/png',
      bytes: redactedPng,
      redactions: [{ x: 0, y: 0, width: 1, height: 1 }]
    },
    clock
  );
  return session;
}

export function sampleSessions(): BugSession[] {
  return [
    buildSession('Login failure after biometric retry', 1, [
      'Summary: Login fails after biometric retry on Android.',
      'Step 1: Open the app from a cold start.',
      'Step 2: Enter the seeded QA account email.',
      'Step 3: Cancel biometric prompt, then retry password login.',
      'Expected: User reaches the dashboard.',
      'Actual: The spinner stays visible and the login button remains disabled.'
    ]),
    buildSession('Checkout layout overflows on compact screen', 2, [
      'Summary: Checkout action bar overflows on 390px wide screens.',
      'Open checkout with three cart items.',
      'Rotate from landscape back to portrait.',
      'Tap the coupon field and dismiss keyboard.',
      'Expected: Primary action remains visible and aligned.',
      'Actual: The action bar clips below the safe area.'
    ]),
    buildSession('Offline sync conflict drops edited note', 3, [
      'Summary: Offline note edits are lost after conflict resolution.',
      'Disable network before editing a saved note.',
      'Change note text and reconnect.',
      'Retry sync from the banner.',
      'Expected: The conflict dialog preserves the local edit.',
      'Actual: Server text wins without a merge prompt.'
    ])
  ];
}
