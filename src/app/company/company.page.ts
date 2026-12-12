import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonIcon } from '@ionic/angular';
import { arrowBackOutline, heartOutline, homeOutline, peopleOutline, personOutline } from 'ionicons/icons';
import { FilmProgressComponent } from '../film-progress/film-progress.component';
import { FilmMoodService } from '../services/film-mood.service';

@Component({
  selector: 'app-company',
  templateUrl: './company.page.html',
  styles: [':host { display: block; height: 100%; }'],
  imports: [FilmProgressComponent, IonButton, IonContent, IonIcon],
})
export class CompanyPage {
  private readonly router = inject(Router);
  protected readonly selection = inject(FilmMoodService);
  protected readonly backIcon = arrowBackOutline;
  protected readonly icons: Readonly<Record<string, string>> = {
    solo: personOutline,
    couple: heartOutline,
    friends: peopleOutline,
    family: homeOutline,
  };

  protected goBack(): void {
    void this.router.navigate(['/mood']);
  }

  protected continue(): void {
    if (this.selection.selection()) {
      void this.router.navigate(['/result']);
    }
  }
}
