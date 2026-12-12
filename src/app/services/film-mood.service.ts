import { computed, Injectable, signal } from '@angular/core';
import options from './film-mood-options.json';
import type { FilmSelection } from './film-recommendation';

@Injectable({ providedIn: 'root' })
export class FilmMoodService {
  readonly genres = options.genres;
  readonly moods = options.moods;
  readonly companies = options.companies;

  private readonly genre = signal<string | null>(null);
  private readonly mood = signal<string | null>(null);
  private readonly company = signal<string | null>(null);
  readonly selectedGenre = this.genre.asReadonly();
  readonly selectedMood = this.mood.asReadonly();
  readonly selectedCompany = this.company.asReadonly();
  readonly selection = computed<FilmSelection | null>(() => {
    const genre = this.genre();
    const mood = this.mood();
    const company = this.company();
    return genre && mood && company ? { genre, mood, company } : null;
  });

  selectGenre(id: string): void {
    if (this.genres.some(option => option.id === id)) {
      this.genre.set(id);
    }
  }

  selectMood(id: string): void {
    if (this.moods.some(option => option.id === id)) {
      this.mood.set(id);
    }
  }

  selectCompany(id: string): void {
    if (this.companies.some(option => option.id === id)) {
      this.company.set(id);
    }
  }

  reset(): void {
    this.genre.set(null);
    this.mood.set(null);
    this.company.set(null);
  }
}
