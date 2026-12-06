type WedgeLinesSide = 'left' | 'right';

const VIEW_WIDTH = 150;
const VIEW_HEIGHT = 64;
const BLOCK_WIDTH = 64;
const OFFSETS = [9, 18, 27, 36, 45, 54, 63, 72];

/**
 * Decorative diagonal lines on the white navbar surface, flush to the crimson
 * block's diagonal cut: 4 long lines spanning the bar height and 4 short
 * segments pressed to the top and bottom. Decorative only.
 */
export function NavWedgeLines({ side }: { side: WedgeLinesSide }) {
  const cutX = (y: number) => (side === 'left' ? BLOCK_WIDTH - y : VIEW_WIDTH - y);
  const direction = side === 'left' ? 1 : -1;
  const color = 'var(--accent-solid)';

  const lines = OFFSETS.map((offset, index) => {
    const shift = offset * direction;
    const isLong = index % 2 === 0;
    if (isLong) {
      return (
        <line
          key={'long-' + index}
          x1={cutX(-6) + shift}
          y1={-6}
          x2={cutX(70) + shift}
          y2={70}
          stroke={color}
          strokeWidth={5}
          strokeLinecap="butt"
        />
      );
    }
    const pressedTop = index % 4 === 1;
    return pressedTop ? (
      <line
        key={'short-top-' + index}
        x1={cutX(-4) + shift}
        y1={-4}
        x2={cutX(30) + shift}
        y2={30}
        stroke={color}
        strokeWidth={3}
        strokeLinecap="butt"
      />
    ) : (
      <line
        key={'short-bottom-' + index}
        x1={cutX(34) + shift}
        y1={34}
        x2={cutX(68) + shift}
        y2={68}
        stroke={color}
        strokeWidth={3}
        strokeLinecap="butt"
      />
    );
  });

  return (
    <svg
      viewBox={'0 0 ' + VIEW_WIDTH + ' ' + VIEW_HEIGHT}
      preserveAspectRatio="none"
      className="h-full w-full overflow-hidden"
      aria-hidden="true"
      focusable="false"
    >
      {lines}
    </svg>
  );
}
