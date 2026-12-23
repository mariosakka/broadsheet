/** True when `a` is a lower release than `b` (major.minor.patch; a prerelease sorts below its release). Throws on non-semver input. */
export function isLower(a: string, b: string): boolean {
  const parse = (v: string): [number[], boolean] => {
    const m = /^(\d+)\.(\d+)\.(\d+)(-[0-9A-Za-z.-]+)?(?:\+.*)?$/.exec(v);
    if (!m) throw new Error(`Not a semver version: ${v}`);
    return [[Number(m[1]), Number(m[2]), Number(m[3])], Boolean(m[4])];
  };
  const [x, xPre] = parse(a);
  const [y, yPre] = parse(b);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i]! < y[i]!;
  return xPre && !yPre;
}
