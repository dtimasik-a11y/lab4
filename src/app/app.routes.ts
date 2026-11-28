import { Routes } from '@angular/router';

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
    loadComponent: () => import('./mood/mood.page').then((m) => m.MoodPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];