export function ScrollProgress({ progress }: { progress: number }) {
  return (
    <div
      id="prog"
      aria-hidden="true"
      style={{ transform: `scaleX(${progress})` }}
      className="pointer-events-none fixed top-0 left-0 z-[100] h-[3px] w-full origin-left bg-[var(--or)]"
    />
  );
}
