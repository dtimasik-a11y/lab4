
import { FilmTrailerComponent } from '../result/film-trailer.component';
import { DeviceService } from '../services/device.service';
import { AccountService } from '../services/account.service';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonButton } from '@ionic/angular';

import { FilmProgressComponent } from '../film-progress/film-progress.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [FilmTrailerComponent, IonContent, IonButton, FilmProgressComponent],
})
export class HomePage {
  readonly device = inject(DeviceService);
  private router = inject(Router);

  readonly account = inject(AccountService);
  readonly error = signal('');

  async logout() {
    try {
      await this.account.logout();
      await this.router.navigateByUrl('/home', { replaceUrl: true });
    } catch {
      this.error.set('Не вдалося вийти. Повтори спробу.');
    }
  }

  start(): void {
    this.router.navigate(['/genres']);
  }
}
