import { HairlineFigure, type HairlineFigureName } from './HairlineFigure';

type FigureConfig = {
  desktop: HairlineFigureName;
  mobile: HairlineFigureName;
  intensity: number;
};

/**
 * One quiet figure at the end of each public page. Pages with room inside
 * their modules add their own InlineFigure accents on top of this baseline.
 */
const PAGE_FIGURES: Record<string, FigureConfig> = {
  home: { desktop: 'terrain', mobile: 'turntable', intensity: 0.35 },
  programmes: { desktop: 'sieve', mobile: 'sieve', intensity: 0.35 },
  programme: { desktop: 'drawer', mobile: 'stack', intensity: 0.35 },
  schools: { desktop: 'rail', mobile: 'drawer', intensity: 0.35 },
  school: { desktop: 'rail', mobile: 'drawer', intensity: 0.35 },
  admissions: { desktop: 'elevator', mobile: 'stack', intensity: 0.35 },
  fees: { desktop: 'sieve', mobile: 'stack', intensity: 0.35 },
  news: { desktop: 'riffle', mobile: 'format', intensity: 0.35 },
  article: { desktop: 'format', mobile: 'format', intensity: 0.3 },
  research: { desktop: 'relay', mobile: 'hub', intensity: 0.35 },
  'campus-life': { desktop: 'riffle', mobile: 'basket', intensity: 0.35 },
  'language-centre': { desktop: 'settle', mobile: 'relay', intensity: 0.35 },
  about: { desktop: 'vault', mobile: 'relay', intensity: 0.35 },
  agents: { desktop: 'rail', mobile: 'relay', intensity: 0.35 },
  contact: { desktop: 'dish', mobile: 'rail', intensity: 0.35 },
  privacy: { desktop: 'vault', mobile: 'lockers', intensity: 0.3 },
  accessibility: { desktop: 'keyboard', mobile: 'sieve', intensity: 0.35 },
  'url-map': { desktop: 'terminal', mobile: 'settle', intensity: 0.3 },
  search: { desktop: 'query', mobile: 'sieve', intensity: 0.3 },
};

export function PageFigure({ page }: { page: string }) {
  const config = PAGE_FIGURES[page];
  if (!config) return null;

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8" aria-hidden="true">
      <div className="flex justify-end pb-10 pt-2">
        <div className="w-32 sm:w-40">
          <HairlineFigure
            desktop={config.desktop}
            mobile={config.mobile}
            intensity={0.5}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}