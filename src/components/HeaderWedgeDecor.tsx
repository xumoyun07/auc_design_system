import { NavMobileAccents } from './NavMobileAccents';
import { NavWedgeLines } from './NavWedgeLines';

type DecorBreakpoint = 'lg' | 'xl';

/**
 * The institutional header decoration: crimson diagonal end blocks plus diagonal
 * linework on the surface, flush to the diagonal cut. Shared by the public site
 * header and the signed-in dashboards so the chrome reads as one system.
 */
export function HeaderWedgeDecor({
  from = 'lg',
  mobileAccents = false,
}: {
  from?: DecorBreakpoint;
  mobileAccents?: boolean;
}) {
  const desktop = from === 'xl' ? 'hidden xl:block' : 'hidden lg:block';

  return (
    <>
      <span
        aria-hidden="true"
        className={'pointer-events-none absolute inset-y-0 left-0 z-0 w-16 ' + desktop}
        style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)', background: 'var(--accent-solid)' }}
      />
      <span
        aria-hidden="true"
        className={'pointer-events-none absolute inset-y-0 right-0 z-0 w-16 ' + desktop}
        style={{ clipPath: 'polygon(100% 100%, 100% 0, 0 100%)', background: 'var(--accent-solid)' }}
      />
      {mobileAccents && <NavMobileAccents />}
      <div
        aria-hidden="true"
        className={'pointer-events-none absolute inset-y-0 left-0 z-0 w-[150px] overflow-hidden ' + desktop}
      >
        <NavWedgeLines side="left" />
      </div>
      <div
        aria-hidden="true"
        className={'pointer-events-none absolute inset-y-0 right-0 z-0 w-[150px] overflow-hidden ' + desktop}
      >
        <NavWedgeLines side="right" />
      </div>
    </>
  );
}
