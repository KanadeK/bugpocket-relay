const secretPatterns = [
  /gh[pousr]_[A-Za-z0-9_]{20,}/,
  /xox[baprs]-[A-Za-z0-9-]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /(?:(?:api|secret|token|password)[_-]?key|password)\s*[:=]\s*['"]?[A-Za-z0-9_./+=-]{12,}/i
];

export interface SecretScanResult {
  safe: boolean;
  matches: string[];
}

export function scanForSecrets(text: string): SecretScanResult {
  const matches = secretPatterns
    .map((pattern) => text.match(pattern)?.[0])
    .filter((value): value is string => Boolean(value));
  return { safe: matches.length === 0, matches };
}

export function assertNoSecrets(text: string): void {
  const result = scanForSecrets(text);
  if (!result.safe) {
    throw new Error(`Potential secret detected: ${result.matches.join(', ')}`);
  }
}
