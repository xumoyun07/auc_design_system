import {Writable} from 'node:stream';
import {renderToPipeableStream} from 'react-dom/server';
import App from './App.tsx';
import type {Language} from './data/i18n';
import type {DensityMode, ThemeChoice} from './utils/theme';
import type {HomeNewsData, NewsIndexData} from './utils/newsMap';
import type {NewsArticle, Programme} from './data/catalog';
import type {SchoolDetailData} from './utils/catalogMap';
import type {CatalogIndexData} from './server/publicCatalog';

export type RenderResult = {html: string; status: number};

export type RenderInitial = {themeChoice?: ThemeChoice | null; density?: DensityMode | null; homeNews?: HomeNewsData | null; newsIndex?: NewsIndexData | null; newsArticle?: NewsArticle | null; programmeDetail?: Programme | null; schoolDetail?: SchoolDetailData | null; catalogIndex?: CatalogIndexData | null};

/**
 * Server entry for React SSR. Waits for every Suspense boundary (including
 * route-level lazy chunks) before resolving so the HTML is complete.
 */
export async function render(
  url: string,
  lang: Language = 'en',
  initial: RenderInitial = {}
): Promise<RenderResult> {
  const html = await new Promise<string>((resolve, reject) => {
    let output = '';
    const sink = new Writable({
      write(chunk: Buffer | string, _encoding, callback) {
        output += chunk.toString();
        callback();
      },
    });
    sink.on('finish', () => resolve(output));
    sink.on('error', reject);

    const stream = renderToPipeableStream(
      <App
        initialUrl={url}
        initialLang={lang}
        initialThemeChoice={initial.themeChoice}
        initialDensity={initial.density}
        homeNews={initial.homeNews}
        newsIndex={initial.newsIndex}
        newsArticle={initial.newsArticle}
        programmeDetail={initial.programmeDetail}
        schoolDetail={initial.schoolDetail}
        catalogIndex={initial.catalogIndex}
      />,
      {
      onAllReady() {
        stream.pipe(sink);
      },
        onError(error) {
          reject(error);
        },
      }
    );
  });
  return {html, status: 200};
}