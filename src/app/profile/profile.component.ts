import { Component, computed, inject, signal } from '@angular/core';
import { TuiAvatar, } from '@taiga-ui/kit';
import { ProfileData, SupabaseService } from '../core/supabase.service';
import { TuiButton, TuiIcon, TuiLoader } from '@taiga-ui/core';
import { I18nPluralPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-profile',
  imports: [TuiAvatar, TuiLoader, TuiIcon, TuiButton, I18nPluralPipe, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent {
  private readonly supabaseService = inject(SupabaseService);
  protected readonly data = signal<ProfileData | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  protected readonly email = computed(() => this.supabaseService.session()?.user.email ?? '');
  // protected readonly email = computed(() => "cpeck@mail.ru");
  protected readonly shownName = computed(
    () => this.data()?.displayName?.trim() || this.email(),
  );
  // protected readonly shownName = computed(() => "Masya");
  protected readonly initials = computed(() => (this.shownName()[0] ?? '?').toUpperCase());

  protected readonly goalReached = computed(() => {
    const d = this.data();
    return !!d?.goal && d.goal.target > 0 && d.entriesLast7Days >= d.goal.target;
  });

  protected readonly daysMap = {
    one: 'день',
    few: 'дня',
    many: 'дней',
    other: 'дня',
  };

  constructor() {
    this.load();
  }

  private async load() {
    try {
      this.data.set(await this.supabaseService.getProfileData());
    } catch (e) {
      console.error(e);
      this.error.set('Не удалось загрузить профиль');
    } finally {
      this.loading.set(false);
    }
  }
}
