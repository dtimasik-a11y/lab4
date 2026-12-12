import { computed, Injectable, signal } from '@angular/core';

import type { FilmSelection } from './film-recommendation';

interface Option { kind: string; id: string; label: string }

@Injectable({ providedIn: 'root' })
export class FilmMoodService {
  genres: Option[] = [];
  moods: Option[] = [];
  companies: Option[] = [];

  setOptions(rows: Option[]) {
    this.genres = rows.filter(row => row.kind === 'genre');
    this.moods = rows.filter(row => row.kind === 'mood');
    this.companies = rows.filter(row => row.kind === 'company');
    this.reset();
  }

  hasOptions() {
    return this.genres.length && this.moods.length && this.companies.length;
  }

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
