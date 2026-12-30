import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { SupabaseService } from '../supabase.service';
import { TuiIcon, TuiInput, TuiTextfield, TuiButton } from '@taiga-ui/core';
import { TuiPassword } from '@taiga-ui/kit';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

type Mode = 'login' | 'register';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, TuiTextfield, TuiInput, TuiPassword, TuiIcon, TuiButton],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly supabaseService = inject(SupabaseService);
  private readonly formBuilder = inject(FormBuilder).nonNullable;
  private readonly router = inject(Router);

  protected readonly mode = signal<Mode>('login');
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected readonly form = this.formBuilder.group({
    email: [
      '',
      {
        validators: [Validators.required, Validators.email],
      },],
    password: ['',
      {
        validators: [Validators.required, Validators.minLength(6)],
      },],
  });

  get emailControl() {
    return this.form.controls.email;
  }

  get passwordControl() {
    return this.form.controls.password;
  }

  protected readonly submitLabel = computed(() => {
    if (this.loading()) {
      return this.mode() === 'login' ? 'Входим...' : 'Регистрируем...';
    }
    return this.mode() === 'login' ? 'Войти' : 'Зарегистрироваться';

  });

  protected toggleMode() {
    this.mode.update(mode => mode === 'login' ? 'register' : 'login');
    this.error.set('');
    this.form.reset();
  }

  protected async submit() {
    if (this.form.invalid || this.form.pending || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.getRawValue();

    this.loading.set(true);
    this.error.set('');

    try {
      const result =
        this.mode() === 'login'
          ? await this.supabaseService.signIn(email, password)
          : await this.supabaseService.signUpNewUser(email, password);

      if (result.error) {
        const exists = /already registered/i.test(result.error.message);
        this.error.set(exists ? 'Этот email уже зарегистрирован' : result.error.message);
        return;
      }

      if (result.data.user && result.data.session) {
        this.router.navigate(['/app-not-found']);
      }
    } catch (err: any) {
      this.error.set('Произошла неизвестная ошибка');
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }
}
