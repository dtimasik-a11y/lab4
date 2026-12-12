import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import type { FilmIdentity, FilmRecommendation, FilmSelection } from './film-recommendation';

@Injectable({ providedIn: 'root' })
export class FilmRecommendationService {
  async recommend(selection: FilmSelection, signal: AbortSignal, exclude?: FilmIdentity): Promise<FilmRecommendation> {
    const response = await fetch(environment.recommendationApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...selection, exclude }),
      signal,
    });

    if (response.status === 429) {
      throw new RecommendationError('Підбір тимчасово перевантажений. Спробуй трохи згодом.');
    }
    if (!response.ok) {
      throw new RecommendationError('Сервіс підбору зараз недоступний. Спробуй ще раз.');
    }

    return await response.json() as FilmRecommendation;
  }
}

export class RecommendationError extends Error {}
