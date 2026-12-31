import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { TuiButton } from '@taiga-ui/core';
import { TuiNavigation } from '@taiga-ui/layout';
import { SupabaseService } from '../../core/supabase.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterOutlet, RouterLink, TuiNavigation, TuiButton],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);

  protected readonly expanded = signal(true);

  protected readonly items = [
    { label: 'Календарь', icon: '@tui.calendar', link: '/calendar' },
    { label: 'Записи', icon: '@tui.scroll-text', link: '/notes' },
    { label: 'Профиль', icon: '@tui.user-round', link: '/profile' },
  ];

  protected async logout() {
    await this.supabase.signOut();
    await this.router.navigate(['/login']);
  }

}
