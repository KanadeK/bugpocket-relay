import { organizeReport } from '../../src/domain/organize';
import { sampleSessions } from '../../src/domain/samples';

describe('organizeReport', () => {
  it('turns captured notes into structured reproduction fields', () => {
    const report = organizeReport(sampleSessions()[0]);

    expect(report.summary).toContain('Login fails');
    expect(report.stepsToReproduce).toEqual([
      'Open the app from a cold start.',
      'Enter the seeded QA account email.',
      'Cancel biometric prompt, then retry password login.'
    ]);
    expect(report.expectedResult).toBe('User reaches the dashboard.');
    expect(report.actualResult).toContain('spinner stays visible');
    expect(report.environment).toContain('Platform: android');
  });

  it('falls back to plain note lines when numbered labels are absent', () => {
    const session = sampleSessions()[1];
    const report = organizeReport(session);

    expect(report.stepsToReproduce).toContain('Open checkout with three cart items.');
    expect(report.stepsToReproduce).toContain('Rotate from landscape back to portrait.');
  });

  it('handles numeric labels and default expected or actual fields', () => {
    const base = sampleSessions()[0];
    const report = organizeReport({
      ...base,
      notes: [
        {
          id: 'n1',
          kind: 'text',
          body: '1. Open settings\n2.',
          createdAt: base.createdAt
        }
      ]
    });

    expect(report.summary).toBe(base.title);
    expect(report.stepsToReproduce).toEqual(['Open settings', 'Step 2']);
    expect(report.expectedResult).toBe('The app should complete the task reliably.');
    expect(report.actualResult).toBe('The observed behavior differs from expectation.');
  });
});
