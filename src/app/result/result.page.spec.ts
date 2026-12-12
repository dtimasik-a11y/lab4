import { testOptions } from '../services/options.fixture';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { vi } from 'vitest';
import { FilmMoodService } from '../services/film-mood.service';
import { FilmRecommendationService, RecommendationError } from '../services/film-recommendation.service';
import { ResultPage } from './result.page';

describe('ResultPage', () => {
  let fixture: ComponentFixture<ResultPage>;
  let selection: FilmMoodService;
  const film = {
    title: 'Сталевий гігант', originalTitle: 'The Iron Giant', year: 1999, durationMinutes: 86,
    synopsis: 'Хлопець товаришує з роботом.', reason: 'Пригода для сімейного вечора.',
  };
  const recommend = vi.fn<FilmRecommendationService['recommend']>();

  beforeEach(async () => {
    recommend.mockReset();
    await TestBed.configureTestingModule({
      imports: [ResultPage],
      providers: [provideRouter([]), provideIonicAngular(), { provide: FilmRecommendationService, useValue: { recommend } }],
    }).compileComponents();
    selection = TestBed.inject(FilmMoodService);
    TestBed.inject(FilmMoodService).setOptions(testOptions);
    selection.selectGenre('fantasy');
    selection.selectMood('calm');
    selection.selectCompany('family');
    fixture = TestBed.createComponent(ResultPage);
  });

  it('loads on entry, reuses the result on return, and excludes it when asking for another film', async () => {
    recommend.mockResolvedValue(film);
    fixture.componentInstance.ionViewWillEnter();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(film.title);
    expect(recommend).toHaveBeenCalledWith({ genre: 'fantasy', mood: 'calm', company: 'family' }, expect.any(AbortSignal), undefined);

    fixture.componentInstance.ionViewWillLeave();
    fixture.componentInstance.ionViewWillEnter();
    expect(recommend).toHaveBeenCalledTimes(1);

    fixture.nativeElement.querySelector('ion-button').click();
    await fixture.whenStable();
    expect(recommend).toHaveBeenLastCalledWith(selection.selection(), expect.any(AbortSignal), { originalTitle: film.originalTitle, year: film.year });
  });

  it('allows retry after a provider failure and resets choices on restart', async () => {
    recommend.mockRejectedValueOnce(new RecommendationError('Спробуй ще раз.')).mockResolvedValueOnce(film);
    fixture.componentInstance.ionViewWillEnter();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Спробуй ще раз.');

    fixture.nativeElement.querySelector('ion-button').click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain(film.title);

    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.nativeElement.querySelector('.fm-result-links button:last-child').click();
    expect(selection.selection()).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/home'], { replaceUrl: true });
  });
});
