import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { ComponentType, CSSProperties, LazyExoticComponent } from 'react';

export type HairlineFigureName =
  | 'riffle' | 'terrain' | 'exploded' | 'phosphor' | 'slow' | 'turntable'
  | 'keyboard' | 'elevator' | 'phone' | 'laptop' | 'terminal' | 'cabinet'
  | 'branches' | 'vault' | 'lockers' | 'padlock' | 'patch' | 'dish'
  | 'router' | 'loupe' | 'sieve' | 'rail' | 'plug' | 'query' | 'drawer'
  | 'basket' | 'plot' | 'hub' | 'relay' | 'settle' | 'format' | 'rebuild' | 'stack';

const COMPONENT_NAMES: Record<HairlineFigureName, string> = {
  riffle: 'Riffle', terrain: 'Terrain', exploded: 'Exploded', phosphor: 'Phosphor',
  slow: 'Slow', turntable: 'Turntable', keyboard: 'Keyboard', elevator: 'Elevator',
  phone: 'Phone', laptop: 'Laptop', terminal: 'Terminal', cabinet: 'Cabinet',
  branches: 'Branches', vault: 'Vault', lockers: 'Lockers', padlock: 'Padlock',
  patch: 'Patch', dish: 'Dish', router: 'Router', loupe: 'Loupe', sieve: 'Sieve',
  rail: 'Rail', plug: 'Plug', query: 'Query', drawer: 'Drawer', basket: 'Basket',
  plot: 'Plot', hub: 'Hub', relay: 'Relay', settle: 'Settle', format: 'Format',
  rebuild: 'Rebuild', stack: 'Stack',
};

type LazyFigure = LazyExoticComponent<ComponentType<{
  intensity?: number;
  'aria-label'?: string;
  className?: string;
}>>;

const cache = new Map<HairlineFigureName, LazyFigure>();

function figureComponent(name: HairlineFigureName): LazyFigure {
  const cached = cache.get(name);
  if (cached) return cached;
  const component = lazy(async () => {
    const module = await import('@lucasmarkes/hairline/react');
    const Figure = module[COMPONENT_NAMES[name] as keyof typeof module] as unknown as ComponentType<{
      intensity?: number;
      'aria-label'?: string;
      className?: string;
    }>;
    return { default: Figure };
  });
  cache.set(name, component);
  return component;
}

const MOBILE_QUERY = '(max-width: 767px)';

/**
 * Wraps a hairline figure with the AUC palette and three guards:
 * the library is imported lazily (so it never touches the entry bundle),
 * the figure mounts only near the viewport, and stills on reduced motion
 * (handled inside the library). Desktop and phone can show different figures.
 */
export function HairlineFigure({
  desktop,
  mobile,
  intensity = 0.4,
  label = 'Decorative isometric illustration',
  className = '',
  plate = 'var(--bg-surface)',
  decorative = true,
}: {
  desktop: HairlineFigureName;
  mobile?: HairlineFigureName;
  intensity?: number;
  label?: string;
  className?: string;
  plate?: string;
  decorative?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(MOBILE_QUERY);
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const name = isMobile && mobile ? mobile : desktop;
  const Figure = figureComponent(name);
  const palette = {
    '--hairline-plate': plate,
    '--hairline-hi': 'var(--accent)',
    '--hairline-edge': 'color-mix(in srgb, var(--accent) 55%, var(--text-secondary))',
    '--hairline-mid': 'var(--border-strong)',
    '--hairline-lo': 'var(--border-subtle)',
  } as CSSProperties;

  return (
    <div
      ref={containerRef}
      className={'relative w-full ' + className}
      style={palette}
      aria-hidden={decorative ? 'true' : undefined}
    >
      {visible ? (
        <Suspense fallback={null}>
          <Figure intensity={intensity} aria-label={label} className="w-full" />
        </Suspense>
      ) : null}
    </div>
  );
}
