export function stableId(prefix: string, seed: string): string {
  const hash = Array.from(seed).reduce((acc, char) => {
    return (acc * 33 + char.charCodeAt(0)) >>> 0;
  }, 5381);
  return `${prefix}_${hash.toString(16).padStart(8, '0')}`;
}
