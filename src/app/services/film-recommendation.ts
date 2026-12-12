export interface FilmSelection {
  genre: string;
  mood: string;
  company: string;
}

export interface FilmIdentity {
  originalTitle: string;
  year: number;
}

export interface FilmRecommendation extends FilmIdentity {
  title: string;
  trailerId?: string | null;
  durationMinutes: number;
  synopsis: string;
  reason: string;
}
