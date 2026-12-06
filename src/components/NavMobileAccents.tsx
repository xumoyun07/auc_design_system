/**
 * Mobile-only navbar decoration. The desktop version uses a 64 px crimson
 * corner block with a long row of diagonal lines; on a 390 px screen that would
 * collide with the brand mark and the action buttons. Instead the mobile header
 * carries two compact corner accents in the otherwise empty top-left and
 * bottom-right strips: a 10 px crimson wedge plus three short diagonal ticks
 * that echo the desktop rhythm at a mobile scale. Purely decorative.
 */
export function NavMobileAccents() {
  const cutX = (y: number) => 10 - y;
  const color = 'var(--accent-solid)';

  const artwork = (
    <svg viewBox="0 0 52 12" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true" focusable="false">
      <polygon points="0,0 10,0 0,10" fill={color} />
      <line x1={cutX(-1) + 5} y1={-1} x2={cutX(13) + 5} y2={13} stroke={color} strokeWidth={3} strokeLinecap="butt" />
      <line x1={cutX(-1) + 10} y1={-1} x2={cutX(8) + 10} y2={8} stroke={color} strokeWidth={2} strokeLinecap="butt" />
      <line x1={cutX(-1) + 15} y1={-1} x2={cutX(13) + 15} y2={13} stroke={color} strokeWidth={3} strokeLinecap="butt" />
    </svg>
  );

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-0 h-[10px] w-[52px] md:h-3 md:w-16 lg:hidden"
      >
        {artwork}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 z-0 h-[10px] w-[52px] md:h-3 md:w-16 lg:hidden"
        style={{ transform: 'scale(-1, -1)' }}
      >
        {artwork}
      </div>
    </>
  );
}