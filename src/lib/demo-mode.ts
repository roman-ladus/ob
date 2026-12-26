/** True when building or rendering the static GitHub Pages demo. */
export function isDemoStatic(): boolean {
  return process.env.DEMO_STATIC === '1';
}
