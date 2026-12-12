import { Injectable, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { config } from '../../environments/public.generated';
import type { FilmRecommendation } from './film-recommendation';

@Injectable({ providedIn: 'root' })
export class DeviceService {
  readonly android = Capacitor.getPlatform() === 'android';
  readonly notice = signal('');
  readonly shareStatus = signal('');
  private readonly sdk = this.android && config.appId ? this.initialize() : null;

  private async initialize() {
    try {
      const { default: sdk } = await import('@onesignal/capacitor-plugin');
      await sdk.initialize(config.appId);
      return sdk;
    } catch {
      return null;
    }
  }

  async notifications() {
    if (!config.appId) return this.notice.set('Для цієї збірки ще не задано OneSignal App ID.');
    this.notice.set('Перевіряємо дозвіл…');
    try {
      const sdk = await this.sdk;
      if (!sdk) return this.notice.set('OneSignal недоступний. Перевір налаштування застосунку.');
      if (!await sdk.Notifications.requestPermission(false)) {
        return this.notice.set('Сповіщення вимкнені. Дозвіл можна змінити в налаштуваннях Android.');
      }
      const subscription = sdk.User.pushSubscription;
      const id = await subscription.getIdAsync();
      this.notice.set(id && await subscription.getOptedInAsync()
        ? 'Підписка активна · …' + id.slice(-6)
        : 'Очікуємо підписку. Перевір ще раз за хвилину.');
    } catch {
      this.notice.set('Не вдалося перевірити підписку. Повтори спробу.');
    }
  }

  async share(movie: FilmRecommendation) {
    this.shareStatus.set('');
    try {
      if (!(await Share.canShare()).value) return this.shareStatus.set('Цей пристрій не підтримує поширення.');
      await Share.share({
        title: movie.title, dialogTitle: 'Поділитися фільмом',
        text: movie.title + ' (' + movie.year + ') · ' + movie.durationMinutes + ' хв\n' + movie.synopsis,
      });
    } catch (e) {
      this.shareStatus.set(e instanceof Error && /cancel|abort/i.test(e.message)
        ? 'Поширення скасовано.' : 'Не вдалося поділитися. Повтори спробу.');
    }
  }
}
