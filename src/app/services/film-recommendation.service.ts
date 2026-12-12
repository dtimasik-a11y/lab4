import { AccountService } from './account.service';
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
    const response = await fetch(environment.recommendationApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ ...selection, exclude }),
      signal,
    });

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
    try {
      return await this.account.save(selection, movie, signal);
    } catch {
      throw new RecommendationError('Не вдалося зберегти фільм. Перевір з’єднання й повтори спробу.');
    }
  }
}

export class RecommendationError extends Error {}
