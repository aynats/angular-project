import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../supabase.service';
import { TuiIcon, TuiInput, TuiTextfield, TuiButton } from '@taiga-ui/core';
import { TuiPassword } from '@taiga-ui/kit';

@Component({
  selector: 'app-login',
  imports: [FormsModule, TuiTextfield, TuiInput, TuiPassword, TuiIcon, TuiButton],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  protected mode = signal<'login' | 'register'>('login');
  email = signal('');
  password = signal('');

  loading = signal(false);
  error = signal('');

  protected submitLabel = computed(() => {
    if (this.loading()) {
      return this.mode() === 'login' ? 'Входим...' : 'Регистрируем...';
    }
    return this.mode() === 'login' ? 'Войти' : 'Зарегистрироваться';
  });

  constructor(private supabaseService: SupabaseService) { }

  protected toggleMode() {
    this.mode.update(m => m === 'login' ? 'register' : 'login');
    this.error.set('');
  }

  async submit(event: Event) {
    event.preventDefault();
    this.error.set('');

    if (!this.email() || !this.password()) {
      this.error.set('Пожалуйста, заполните все поля.');
      return;
    }

    this.loading.set(true);

    try {
      if (this.mode() === 'login') {
        const { data, error } = await this.supabaseService.signIn(this.email(), this.password());
        // ...
      } else {
        const data = await this.supabaseService.signUpNewUser(this.email(), this.password());
        // ...
      }
      const { data, error } = await this.supabaseService.signIn(
        this.email(),
        this.password()
      );

      if (error) {
        // Если Supabase вернул ошибку (неверный пароль и т.д.)
        this.error.set(error.message);
      } else if (data.user) {
        // Если ошибки нет и пользователь получен
        console.log('Вход!', data.user);
        // Здесь в будущем мы сделаем редирект на страницу календаря (Router)
      }
    } catch (err: any) {
      this.error.set('Произошла неизвестная ошибка');
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }
}
