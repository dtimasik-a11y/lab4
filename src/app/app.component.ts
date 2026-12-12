import { Component, inject, signal } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { AccountService } from './services/account.service';
import { AuthComponent } from './auth/auth.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, AuthComponent],
})
export class AppComponent {
  readonly account = inject(AccountService);
  private readonly router = inject(Router);
  readonly message = signal('');

  async logout() {
    try {
      await this.account.logout();
      await this.router.navigateByUrl('/home', {replaceUrl: true});
    } catch {
      this.message.set('Не вдалося вийти. Повтори спробу.');
    }
  }
}
