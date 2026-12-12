import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonButton } from '@ionic/angular';
import { FilmMoodService } from '../services/film-mood.service';

import { FilmProgressComponent } from '../film-progress/film-progress.component';

@Component({
  selector: 'app-genres',
  templateUrl: './genres.page.html',
  styleUrls: ['./genres.page.scss'],
  standalone: true,
  imports: [IonContent, IonButton, FilmProgressComponent],
})
export class GenresPage {
  private router = inject(Router);
  readonly filmMoodService = inject(FilmMoodService);

  selectGenre(id: string): void {
    this.filmMoodService.selectGenre(id);
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  continue(): void {
    if (this.filmMoodService.selectedGenre()) {
      this.router.navigate(['/mood']);
    }
  }
}
