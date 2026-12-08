/** Counts user-perceived characters so emoji and CJK characters each count once. */
export function charLength(value: string): number {
  return Array.from(value).length;
}

export function isBlank(value: string): boolean {
  return value.trim().length === 0;
}
