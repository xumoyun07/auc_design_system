import { HairlineFigure, type HairlineFigureName } from './HairlineFigure';

/**
 * Small figure placed inside a module header or an empty column, so figures
 * are not confined to the page bottom. Purely decorative.
 */
export function InlineFigure({
  desktop,
  mobile,
  intensity = 0.5,
  className = '',
}: {
  desktop: HairlineFigureName;
  mobile?: HairlineFigureName;
  intensity?: number;
  className?: string;
}) {
  return (
    <div className={'w-14 shrink-0 sm:w-20 lg:w-24 ' + className} aria-hidden="true">
      <HairlineFigure desktop={desktop} mobile={mobile} intensity={intensity} className="w-full" />
    </div>
  );
}