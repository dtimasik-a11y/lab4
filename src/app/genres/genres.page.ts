import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  videocamOutline,
  happyOutline,
  rocketOutline,
  heartOutline,
  skullOutline,
  eyeOutline,
} from 'ionicons/icons';
import { FilmMoodService } from '../services/film-mood.service';

@Component({
  selector: 'app-genres',
  templateUrl: './genres.page.html',
  styleUrls: ['./genres.page.scss'],
  standalone: true,
  imports: [IonContent, IonButton, IonIcon],
})
export class GenresPage {
  private router = inject(Router);
  readonly filmMoodService = inject(FilmMoodService);

  constructor() {
    addIcons({
      arrowBackOutline,
      videocamOutline,
      happyOutline,
      rocketOutline,
      heartOutline,
      skullOutline,
      eyeOutline,
    });
  }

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