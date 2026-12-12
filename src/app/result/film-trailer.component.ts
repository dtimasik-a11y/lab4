import { Component, computed, effect, input, signal } from '@angular/core';
import type { FilmIdentity } from '../services/film-recommendation';

interface CatalogFilm { id: string; name: string; releaseInfo: string }
interface Trailer { type: string; source: string }

@Component({
  selector: 'app-film-trailer',
  template: `
    <a class="fm-link" [href]="url() || search()" target="_blank" rel="noopener noreferrer">
      {{ url() ? '▶ Дивитися трейлер' : 'Знайти трейлер на YouTube' }}
    </a>`,
  styles: ['a { display: inline-block; text-underline-offset: 3px; }'],
})
export class FilmTrailerComponent {
  readonly film = input.required<FilmIdentity>();
  readonly url = signal('');
  readonly search = computed(() => 'https://www.youtube.com/results?search_query=' +
    encodeURIComponent(this.film().originalTitle + ' ' + this.film().year + ' official trailer'));

  constructor() {
    effect(cleanup => {
      const film = this.film();
      const request = new AbortController();
      cleanup(() => request.abort());
      this.url.set('');
      void this.lookup(film, request.signal);
    });
  }

  private async lookup(film: FilmIdentity, signal: AbortSignal) {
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
