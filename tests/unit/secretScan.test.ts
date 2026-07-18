import { assertNoSecrets, scanForSecrets } from '../../src/domain/secretScan';

describe('secret scanning', () => {
  it('flags token-like strings before export', () => {
    const token = `ghp_${'abcdefghijklmnopqrstuvwxyz123456'}`;
    const result = scanForSecrets(`token_key = ${token}`);

    expect(result.safe).toBe(false);
    expect(result.matches[0]).toContain('ghp_');
  });

  it('allows ordinary reproduction text', () => {
    expect(() => assertNoSecrets('Expected: dashboard opens after login.')).not.toThrow();
  });

  it('throws on secret-like export content', () => {
    const token = `ghp_${'abcdefghijklmnopqrstuvwxyz123456'}`;
    expect(() => assertNoSecrets(`password_key = ${token}`)).toThrow(/Potential secret/);
  });
});
