import { HairlineFigure, type HairlineFigureName } from './HairlineFigure';

/**
 * Small decorative figure pinned to the top-right of a page header. Hidden on
 * the narrowest screens so it never competes with the headline.
 */
export function HeaderFigure({
  desktop,
  mobile,
  className = '',
}: {
  desktop: HairlineFigureName;
  mobile?: HairlineFigureName;
  className?: string;
}) {
  return (
    <div className={'absolute right-0 top-0 hidden md:block ' + className} aria-hidden="true">
      <div className="w-20 lg:w-24">
        <HairlineFigure desktop={desktop} mobile={mobile} intensity={0.55} className="w-full" />
      </div>
    </div>
  );
}