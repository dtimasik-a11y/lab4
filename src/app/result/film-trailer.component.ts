import { Component, computed, effect, input, signal } from '@angular/core';
import type { FilmRecommendation } from '../services/film-recommendation';

interface CatalogFilm { id: string; name: string; releaseInfo: string }
interface Trailer { type: string; source: string }

@Component({
  selector: 'app-film-trailer',
  template: `
    @if (url()) {
      <a class="preview" [href]="url()" target="_blank" rel="noopener noreferrer" [attr.aria-label]="'Дивитися трейлер · ' + film().title">
        <img loading="lazy" [src]="'https://i.ytimg.com/vi/' + url().slice(-11) + '/hqdefault.jpg'" alt="">
        <span aria-hidden="true">▶</span>
      </a>
    }
    <a class="fm-link" [href]="url() || search()" target="_blank" rel="noopener noreferrer">
      {{ url() ? '▶ Дивитися трейлер' : 'Знайти трейлер на YouTube' }}
    </a>`,
  styles: ['.preview { position: relative; display: grid; place-items: center; margin-top: 16px; border-radius: 12px; overflow: hidden; background: #181520; } .preview img { width: 100%; aspect-ratio: 16/9; object-fit: cover; } .preview span { position:absolute; background:#201a31df; color:white; border-radius:50%; padding:12px 15px; } a { display: inline-block; text-underline-offset: 3px; }'],
})
export class FilmTrailerComponent {
  readonly film = input.required<FilmRecommendation>();
  readonly url = signal('');
  readonly search = computed(() => 'https://www.youtube.com/results?search_query=' +
    encodeURIComponent(this.film().originalTitle + ' ' + this.film().year + ' official trailer'));

  constructor() {
    effect(cleanup => {
      const film = this.film();
      const request = new AbortController();
      cleanup(() => request.abort());
      if (film.trailerId && /^[\w-]{11}$/.test(film.trailerId)) {
        this.url.set('https://www.youtube.com/watch?v=' + film.trailerId);
        return;
      }
      this.url.set('');
      void this.lookup(film, request.signal);
    });
  }

  private async lookup(film: FilmRecommendation, signal: AbortSignal) {
    const base = 'https://v3-cinemeta.strem.io';
    const options = { signal: AbortSignal.any([signal, AbortSignal.timeout(6000)]) };
    try {
      const catalog = await fetch(base + '/catalog/movie/top/search=' + encodeURIComponent(film.originalTitle) + '.json', options);
      if (!catalog.ok) return;
      const { metas } = await catalog.json() as { metas: CatalogFilm[] };
      const match = metas.find(item => item.name.toLowerCase() === film.originalTitle.toLowerCase()
        && Number(item.releaseInfo) === film.year && /^tt\d+$/.test(item.id));
      if (!match) return;
      const response = await fetch(base + '/meta/movie/' + match.id + '.json', options);
      if (!response.ok) return;
      const { meta } = await response.json() as { meta: { trailers?: Trailer[] } };
      const trailer = meta.trailers?.find(item => item.type === 'Trailer' && /^[\w-]{11}$/.test(item.source));
      if (trailer && !signal.aborted) this.url.set('https://www.youtube.com/watch?v=' + trailer.source);
    } catch {
      // The title-specific YouTube search remains available when the catalog is offline.
    }
  }
}
