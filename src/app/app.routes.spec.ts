import { testOptions } from './services/options.fixture';
import { AccountService } from './services/account.service';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIonicAngular } from '@ionic/angular';
import { routes } from './app.routes';
import { CompanyPage } from './company/company.page';
import { GenresPage } from './genres/genres.page';
import { MoodPage } from './mood/mood.page';
import { ResultPage } from './result/result.page';
import { FilmMoodService } from './services/film-mood.service';

describe('Film Mood questionnaire', () => {
  it('requires each selection in order and preserves the company when going back', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), { provide: AccountService, useValue: { client: null } }, provideIonicAngular()] });
    const harness = await RouterTestingHarness.create();
    const router = TestBed.inject(Router);
    const preferences = TestBed.inject(FilmMoodService);
    TestBed.inject(FilmMoodService).setOptions(testOptions);

    const genres = await harness.navigateByUrl('/result', GenresPage);
    expect(router.url).toBe('/genres');
    genres.selectGenre('fantasy');

    const mood = await harness.navigateByUrl('/result', MoodPage);
    expect(router.url).toBe('/mood');
    mood.selectMood('calm');
    mood.continue();
    await harness.fixture.whenStable();
    expect(router.url).toBe('/company');

    await harness.navigateByUrl('/result', CompanyPage);
    expect(router.url).toBe('/company');
    const family = Array.from(harness.routeNativeElement?.querySelectorAll<HTMLButtonElement>('.fm-option') ?? [])
      .find(button => button.textContent?.includes('З родиною'));
    expect(family).toBeDefined();
    family?.click();
    harness.detectChanges();
    expect(family?.getAttribute('aria-pressed')).toBe('true');

    await harness.navigateByUrl('/result', ResultPage);
    expect(router.url).toBe('/result');
    await harness.navigateByUrl('/company', CompanyPage);
    expect(preferences.selection()).toEqual({ genre: 'fantasy', mood: 'calm', company: 'family' });
  });
});
