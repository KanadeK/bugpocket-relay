import { BugSession, OrganizedReport } from './types';

function linesFromNotes(session: BugSession): string[] {
  return session.notes
    .flatMap((note) => note.body.split(/\r?\n|(?:\.\s+)/))
    .map((line) => line.trim())
    .filter(Boolean);
}

function stripLabel(line: string): string {
  return line
    .replace(/^(?:\d+[.)]|step|expected|actual|summary|environment)\s*\d*\s*[:.-]?\s*/i, '')
    .trim();
}

export function organizeReport(session: BugSession): OrganizedReport {
  const lines = linesFromNotes(session);
  const steps = lines
    .filter((line) =>
      /^(step|\d+[.)]|tap|open|enter|go to|disable|enable|retry|rotate|change|reopen)/i.test(line)
    )
    .map(stripLabel);
  const expected = lines.find((line) => /^expected\s*[:.-]/i.test(line));
  const actual = lines.find((line) => /^actual\s*[:.-]/i.test(line));
  const fallbackSteps = lines.filter((line) => !/^expected|actual|summary/i.test(line)).slice(0, 5);

  return {
    summary:
      stripLabel(lines.find((line) => /^summary\s*[:.-]/i.test(line)) ?? session.title) ||
      session.title,
    stepsToReproduce: (steps.length > 0 ? steps : fallbackSteps).map((line, index) =>
      line.match(/^\d+[.)]/) ? stripLabel(line) : stripLabel(line) || `Step ${index + 1}`
    ),
    expectedResult: stripLabel(expected ?? 'Expected: The app should complete the task reliably.'),
    actualResult: stripLabel(actual ?? 'Actual: The observed behavior differs from expectation.'),
    environment: [
      `Platform: ${session.device.platform}`,
      `OS: ${session.device.osVersion}`,
      `App: ${session.device.appVersion}`,
      `Screen: ${session.device.screenWidth}x${session.device.screenHeight}`,
      `Timezone: ${session.device.timezone}`,
      `Locale: ${session.device.locale}`
    ]
  };
}
