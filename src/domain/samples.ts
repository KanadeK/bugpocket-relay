import { PNG } from 'pngjs';
import { fixedClock } from './clock';
import { addAttachment, addNote, createSession } from './sessionBuilder';
import { BugSession, DeviceMetadata } from './types';
import { redactPngBytes } from '../privacy/pngRedaction';

const device: DeviceMetadata = {
  platform: 'android',
  osVersion: 'Android 15',
  appVersion: '2.8.4-internal',
  screenWidth: 390,
  screenHeight: 844,
  timezone: 'Asia/Shanghai',
  locale: 'en-US'
};

export function createSyntheticPng(seed: number, label: string): Uint8Array {
  const png = new PNG({ width: 220, height: 360 });
  for (let y = 0; y < png.height; y += 1) {
    for (let x = 0; x < png.width; x += 1) {
      const index = (png.width * y + x) << 2;
      png.data[index] = (x + seed * 23) % 255;
      png.data[index + 1] = (y + seed * 41) % 255;
      png.data[index + 2] = (x + y + seed * 17) % 255;
      png.data[index + 3] = 255;
    }
  }
  for (let i = 0; i < label.length; i += 1) {
    const startX = 14 + i * 8;
    for (let y = 24; y < 42; y += 1) {
      for (let x = startX; x < startX + 5; x += 1) {
        const index = (png.width * y + x) << 2;
        png.data[index] = 255;
        png.data[index + 1] = 255;
        png.data[index + 2] = 255;
      }
    }
  }
  const buffer = PNG.sync.write(png);
  const output = new Uint8Array(buffer.byteLength);
  output.set(buffer);
  return output;
}

function buildSession(title: string, seed: number, notes: string[]): BugSession {
  const clock = fixedClock(`2026-01-0${seed}T10:00:00.000Z`);
  let session = createSession(title, device, clock);
  for (const note of notes) {
    session = addNote(session, 'text', note, clock);
  }
  const raw = createSyntheticPng(seed, title);
  const redacted = redactPngBytes(raw, [{ x: 18, y: 70, width: 96, height: 42 }]);
  session = addAttachment(
    session,
    {
      kind: 'screenshot',
      filename: `${session.id}-screen-1.png`,
      mimeType: 'image/png',
      bytes: raw
    },
    clock
  );
  session = addAttachment(
    session,
    {
      kind: 'screenshot',
      filename: `${session.id}-screen-2-redacted.png`,
      mimeType: 'image/png',
      bytes: redacted,
      redactions: [{ x: 18, y: 70, width: 96, height: 42 }]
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
