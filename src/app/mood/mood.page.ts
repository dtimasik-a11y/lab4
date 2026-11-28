
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent,
  IonButton,
  ToastController
} from '@ionic/angular';

import { FilmMoodService } from '../services/film-mood.service';

@Component({
  selector: 'app-mood',
  templateUrl: './mood.page.html',
  styleUrls: ['./mood.page.scss'],
  standalone: true,
  imports: [IonContent, IonButton],
})
export class MoodPage {
  private router = inject(Router);
  private toastCtrl = inject(ToastController);

  readonly filmMoodService = inject(FilmMoodService);

  selectMood(id: string): void {
    this.filmMoodService.selectMood(id);
  }

  goBack(): void {
    this.router.navigate(['/genres']);
  }

  async continue(): Promise<void> {
    if (!this.filmMoodService.selectedMood()) {
      return;
    }

    const { genre, mood } =
      this.filmMoodService.getSelectionSummary();

    const toast = await this.toastCtrl.create({
      message: `Обрано: ${genre?.label ?? '—'} • Настрій: ${mood?.label ?? '—'}`,
      duration: 2500,
      position: 'top',
      color: 'primary',
    });

    await toast.present();
  }
}