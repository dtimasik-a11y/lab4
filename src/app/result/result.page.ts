import { FilmTrailerComponent } from './film-trailer.component';
import { DeviceService } from '../services/device.service';
import { Component, inject, signal, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonSpinner } from '@ionic/angular';
import { arrowBackOutline, filmOutline } from 'ionicons/icons';
import { FilmProgressComponent } from '../film-progress/film-progress.component';
import { FilmMoodService } from '../services/film-mood.service';
import type { FilmRecommendation, FilmSelection } from '../services/film-recommendation';
import { FilmRecommendationService, RecommendationError } from '../services/film-recommendation.service';

@Component({
  selector: 'app-result',
  templateUrl: './result.page.html',
  styleUrl: './result.page.scss',
  imports: [FilmTrailerComponent, FilmProgressComponent, IonButton, IonContent, IonIcon, IonSpinner],
})
export class ResultPage implements OnDestroy {
  readonly device = inject(DeviceService);
  private readonly router = inject(Router);
  private readonly preferences = inject(FilmMoodService);
  private readonly recommendations = inject(FilmRecommendationService);
  private currentRequest?: AbortController;
  private lastSelection?: FilmSelection;

  protected readonly choices = signal<FilmRecommendation[]>([]);
  protected readonly movie = signal<FilmRecommendation | null>(null);
  protected readonly error = signal('');
  protected readonly loading = signal(false);
  protected readonly filmIcon = filmOutline;
  protected readonly backIcon = arrowBackOutline;

  ionViewWillEnter(): void {
    if (this.preferences.selection() !== this.lastSelection) {
      this.choices.set([]);
      this.movie.set(null);
    }
    if (!this.movie()) {
      void this.findFilm();
    }
  }

  ngOnDestroy() {
    this.currentRequest?.abort();
  }

  ionViewWillLeave(): void {
    this.currentRequest?.abort();
    this.currentRequest = undefined;
    this.loading.set(false);
    this.error.set('');
  }

  protected async findFilm(): Promise<void> {
    const selection = this.preferences.selection();
    if (!selection || this.currentRequest) return;

    const previous = this.movie();
    const exclude = previous ? { originalTitle: previous.originalTitle, year: previous.year } : undefined;
    const request = new AbortController();
    this.currentRequest = request;
    this.lastSelection = selection;
    this.loading.set(true);
    this.error.set('');

    try {
      const movie = await this.recommendations.recommend(selection, request.signal, exclude);
      if (!request.signal.aborted) {
        this.choices.update(list => list.some(item => item.originalTitle === movie.originalTitle && item.year === movie.year)
          ? list : [...list, movie]);
        this.movie.set(movie);
      }
    } catch (error) {
      if (!request.signal.aborted) {
        this.error.set(error instanceof RecommendationError ? error.message : 'Не вдалося підібрати фільм. Спробуй ще раз.');
      }
    } finally {
      if (this.currentRequest === request) {
        this.currentRequest = undefined;
        this.loading.set(false);
      }
    }
  }

  protected goBack(): void {
    void this.router.navigate(['/company']);
  }

  protected restart(): void {
    this.choices.set([]);
    this.preferences.reset();
    this.movie.set(null);
    void this.router.navigate(['/home'], { replaceUrl: true });
  }
}
