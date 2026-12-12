import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AccountService } from '../services/account.service';
import { AuthComponent } from './auth.component';

describe('Email authentication', () => {
  const auth = { signUp: vi.fn(), signInWithPassword: vi.fn() };
  let form: AuthComponent;

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: AccountService, useValue: { client: { auth } } }],
    });
    form = TestBed.createComponent(AuthComponent).componentInstance;
    form.email = 'person@example.org';
  });

  it('requires two matching passwords and clears them on confirmation', async () => {
    form.switchMode();
    form.password = 'example123';
    form.repeat = 'different';
    await form.submit();
    expect(auth.signUp).not.toHaveBeenCalled();
    expect(form.message()).toContain('не збігаються');
    form.repeat = form.password;
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    await form.submit();
    expect(auth.signUp).toHaveBeenCalledWith({ email: form.email, password: 'example123' });
    expect(form.register).toBe(false);
    expect(form.password + form.repeat).toBe('');
    expect(form.message()).toContain('підтвердь');
  });

  it('allows correcting an invalid login without a second password', async () => {
    form.password = 'example123';
    auth.signInWithPassword.mockResolvedValue({ error: { code: 'invalid_credentials' } });
    await form.submit();
    expect(form.message()).toContain('пароль');
    expect(form.busy()).toBe(false);
    auth.signInWithPassword.mockResolvedValue({ data: { session: {} } });
    await form.submit();
    expect(form.message()).toBe('');
  });
});
