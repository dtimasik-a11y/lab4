import { AccountService } from './account.service';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import type { FilmIdentity, FilmRecommendation, FilmSelection } from './film-recommendation';

@Injectable({ providedIn: 'root' })
export class FilmRecommendationService {
  private readonly account = inject(AccountService);

  async recommend(selection: FilmSelection, signal: AbortSignal, exclude?: FilmIdentity): Promise<FilmRecommendation> {
    const session = await this.account.client?.auth.getSession();
    const token = session?.data.session?.access_token;
    if (!token) throw new RecommendationError('Увійди повторно.');
    const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token };
    const saved = this.account.last();
    const history = [...(saved?.history ?? [])];
    const remember = (film: FilmIdentity) => {
      if (!history.some(item => sameFilm(item, film))) {
        history.push({ originalTitle: film.originalTitle, title: film.title, englishTitle: film.englishTitle, year: film.year });
      }
    };
    if (saved) remember(saved);
    if (exclude) remember(exclude);
    const data = { ...selection, exclude: history.slice(-80) };
    const usb = !environment.production && Capacitor.getPlatform() === 'android' && location.hostname === 'localhost' && !location.port;
    let response: Response;
    try {
      if (usb) {
        const reply = await CapacitorHttp.post({
          url: 'http://127.0.0.1:8787/api/recommendation', headers, data,
          connectTimeout: 5000, readTimeout: 50000,
        });
        signal.throwIfAborted();
        response = Response.json(reply.data, { status: reply.status });
      } else {
        response = await fetch(environment.recommendationApiUrl, {
          method: 'POST', headers, body: JSON.stringify(data), signal,
        });
      }
    } catch {
      throw new RecommendationError(usb
        ? 'Немає зв’язку із сервером підбору. Перевір USB-з’єднання та запуск API на комп’ютері.'
        : 'Не вдалося з’єднатися із сервером підбору.');
    }
    if (response.ok && !response.headers.get('content-type')?.includes('application/json')) {
      throw new RecommendationError('Перевір адресу API рекомендацій у налаштуваннях збірки.');
    }

    if (response.status === 401) {
      throw new RecommendationError('Сесія недійсна. Увійди повторно.');
    }
    if (response.status === 429) {
      throw new RecommendationError('Підбір тимчасово перевантажений. Спробуй трохи згодом.');
    }
    if (!response.ok) {
      throw new RecommendationError('Сервіс підбору зараз недоступний. Спробуй ще раз.');
    }

    const movie = await response.json() as FilmRecommendation;
    if (history.some(item => sameFilm(item, movie))) {
      throw new RecommendationError('Цей фільм уже був у добірці. Спробуй ще раз.');
    }
    remember(movie);
    movie.history = history;
    try {
      return await this.account.save(selection, movie, signal);
    } catch {
      throw new RecommendationError('Не вдалося зберегти фільм. Перевір з’єднання й повтори спробу.');
    }
  }
}

function sameFilm(left: FilmIdentity, right: FilmIdentity) {
  const normalize = (title: string) => title.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const leftNames = [left.originalTitle, left.title, left.englishTitle].filter((name): name is string => !!name).map(normalize);
  const rightNames = [right.originalTitle, right.title, right.englishTitle].filter((name): name is string => !!name).map(normalize);
  return leftNames.some(name => rightNames.includes(name));
}

export class RecommendationError extends Error {}
