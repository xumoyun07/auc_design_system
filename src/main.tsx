import {createRoot, hydrateRoot} from 'react-dom/client';
import App from './App.tsx';
import type {Language} from './data/i18n';
import type {DensityMode, ThemeChoice} from './utils/theme';
import type {HomeNewsData, NewsIndexData} from './utils/newsMap';
import type {NewsArticle, Programme} from './data/catalog';
import type {SchoolDetailData} from './utils/catalogMap';
import type {CatalogIndexData} from './server/publicCatalog';
import './index.css';

declare global {
  interface Window {
    __AUC_INITIAL__?: {
      url?: string;
      lang?: Language;
      themeChoice?: ThemeChoice | null;
      density?: DensityMode | null;
      homeNews?: HomeNewsData | null;
      newsIndex?: NewsIndexData | null;
      newsArticle?: NewsArticle | null;
      programmeDetail?: Programme | null;
      schoolDetail?: SchoolDetailData | null;
      catalogIndex?: CatalogIndexData | null;
    };
  }
}

const rootElement = document.getElementById('root');
if (rootElement) {
  const initial = window.__AUC_INITIAL__;
  const pathname = window.location.pathname.replace(/\/$/, '');
  const urlLang: Language = /(^|\/)ms(\/|$)/.test(pathname) ? 'ms' : 'en';
  const tree = (
    <App
      initialUrl={initial?.url}
      initialLang={initial?.lang ?? urlLang}
      initialThemeChoice={initial?.themeChoice}
      initialDensity={initial?.density}
      homeNews={initial?.homeNews}
      newsIndex={initial?.newsIndex}
      newsArticle={initial?.newsArticle}
      programmeDetail={initial?.programmeDetail}
      schoolDetail={initial?.schoolDetail}
      catalogIndex={initial?.catalogIndex}
    />
  );
  if (rootElement.firstElementChild) {
    hydrateRoot(rootElement, tree);
  } else {
    createRoot(rootElement).render(tree);
  }
}