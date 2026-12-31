import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { SupabaseService } from '../core/supabase.service';
import { TuiIcon, TuiInput, TuiTextfield, TuiButton } from '@taiga-ui/core';
import { TuiPassword } from '@taiga-ui/kit';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { translateAuthError } from './auth-error/auth-error';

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
  private readonly route = inject(ActivatedRoute);

  protected readonly mode = signal<Mode>('login');
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  private readonly returnUrl: string | null = this.route.snapshot.queryParamMap.get('returnUrl');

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

  // protected openForgotPassword() {  }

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
        this.error.set(translateAuthError(result.error));
        return;
      }

      if (result.data.user && result.data.session) {
        if (this.returnUrl
          && this.returnUrl.startsWith('/')
          && !this.returnUrl.startsWith('//')) {
          this.router.navigateByUrl(this.returnUrl, { replaceUrl: true });
        } else {
          this.router.navigate(['/calendar'], { replaceUrl: true });
        }
      }
    } catch (err: any) {
      this.error.set('Произошла неизвестная ошибка');
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }
}
