import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { FilmMoodService } from './services/film-mood.service';

function requireSelections(step: 'mood' | 'company' | 'result'): CanActivateFn {
  return () => {
    const preferences = inject(FilmMoodService);
    const router = inject(Router);
    if (!preferences.selectedGenre()) return router.createUrlTree(['/genres']);
    if (step !== 'mood' && !preferences.selectedMood()) return router.createUrlTree(['/mood']);
    if (step === 'result' && !preferences.selectedCompany()) return router.createUrlTree(['/company']);
    return true;
  };
}

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'genres',
    loadComponent: () => import('./genres/genres.page').then((m) => m.GenresPage),
  },
  {
    path: 'mood',
    canActivate: [requireSelections('mood')],
    loadComponent: () => import('./mood/mood.page').then((m) => m.MoodPage),
  },
  {
    path: 'company',
    canActivate: [requireSelections('company')],
    loadComponent: () => import('./company/company.page').then((m) => m.CompanyPage),
  },
  {
    path: 'result',
    canActivate: [requireSelections('result')],
    loadComponent: () => import('./result/result.page').then((m) => m.ResultPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
