import { Injectable, signal } from '@angular/core';

interface FilmMoodOption {
  id: string;
  label: string;
  icon: string;
}

@Injectable({ providedIn: 'root' })
export class FilmMoodService {
  readonly genres: readonly FilmMoodOption[] = [
    { id: 'drama', label: 'Драма', icon: 'videocam-outline' },
    { id: 'comedy', label: 'Комедія', icon: 'happy-outline' },
    { id: 'fantasy', label: 'Фантастика', icon: 'rocket-outline' },
    { id: 'romance', label: 'Романтика', icon: 'heart-outline' },
    { id: 'horror', label: 'Жахи', icon: 'skull-outline' },
    { id: 'thriller', label: 'Трилер', icon: 'eye-outline' },
  ];

  readonly moods: readonly FilmMoodOption[] = [
    { id: 'happy', label: 'Веселий', icon: 'sunny-outline' },
    { id: 'energetic', label: 'Енергійний', icon: 'flash-outline' },
    { id: 'sad', label: 'Сумний', icon: 'rainy-outline' },
    { id: 'romantic', label: 'Романтичний', icon: 'heart-circle-outline' },
    { id: 'calm', label: 'Спокійний', icon: 'leaf-outline' },
    { id: 'motivated', label: 'Мотиваційний', icon: 'flame-outline' },
  ];

  private readonly genre = signal<string | null>(null);
  private readonly mood = signal<string | null>(null);
  readonly selectedGenre = this.genre.asReadonly();
  readonly selectedMood = this.mood.asReadonly();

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

  getSelectionSummary() {
    return {
      genre: this.genres.find(option => option.id === this.genre()),
      mood: this.moods.find(option => option.id === this.mood()),
    };
  }
}
