import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonButton } from '@ionic/angular';
import { FilmMoodService } from '../services/film-mood.service';

import { FilmProgressComponent } from '../film-progress/film-progress.component';

@Component({
  selector: 'app-mood',
  templateUrl: './mood.page.html',
  styleUrls: ['./mood.page.scss'],
  standalone: true,
  imports: [IonContent, IonButton, FilmProgressComponent],
})
export class MoodPage {
  private router = inject(Router);
  readonly filmMoodService = inject(FilmMoodService);

  selectMood(id: string): void {
    this.filmMoodService.selectMood(id);
  }

  goBack(): void {
    this.router.navigate(['/genres']);
  }

  continue(): void {
    if (this.filmMoodService.selectedMood()) {
      void this.router.navigate(['/company']);
    }
  }
}
