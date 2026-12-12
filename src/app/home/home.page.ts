
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonButton } from '@ionic/angular';

import { FilmProgressComponent } from '../film-progress/film-progress.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [IonContent, IonButton, FilmProgressComponent],
})
export class HomePage {
  private router = inject(Router);

  start(): void {
    this.router.navigate(['/genres']);
  }
}
