import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccountService } from '../services/account.service';

@Component({
  selector: 'app-auth',
  imports: [FormsModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
})
export class AuthComponent {
  readonly account = inject(AccountService);
  readonly busy = signal(false);
  readonly message = signal('');
  register = false;
  email = '';
  password = '';
  repeat = '';

  switchMode() {
    this.register = !this.register;
    this.password = this.repeat = '';
    this.message.set('');
  }

  async submit() {
    if (this.busy()) return;
    const email = this.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return this.message.set('Перевір адресу електронної пошти.');
    if (!this.password || (this.register && this.password.length < 8)) {
      return this.message.set(this.register ? 'Пароль має містити щонайменше 8 символів.' : 'Введи пароль.');
    }
    if (this.register && this.password !== this.repeat) return this.message.set('Паролі не збігаються.');
    const auth = this.account.client?.auth;
    if (!auth) return this.message.set('Вхід недоступний. Потрібні налаштування Supabase.');
    this.busy.set(true);
    this.message.set('');
    try {
      const credentials = {email, password: this.password};
      const { data, error } = this.register ? await auth.signUp(credentials) : await auth.signInWithPassword(credentials);
      if (error) {
        if (error.code === 'email_not_confirmed') this.message.set('Спочатку підтвердь пошту за посиланням у листі.');
        else if (error.status === 429) this.message.set('Забагато спроб. Зачекай і повтори.');
        else this.message.set(this.register ? 'Реєстрація не вдалася. Перевір пошту й вимоги до пароля.' : 'Перевір пошту й пароль та спробуй ще раз.');
      } else if (!data.session) {
        this.switchMode();
        this.message.set('Перевір пошту, підтвердь адресу за посиланням у листі та увійди.');
      }
    } catch {
      this.message.set('Перевір з’єднання та повтори спробу.');
    } finally {
      this.busy.set(false);
    }
  }
}
