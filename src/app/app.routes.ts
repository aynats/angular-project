import { Routes } from '@angular/router';
import { NotFoundComponent } from './not-found/not-found.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.component').then((m) => m.LoginComponent),
    canActivate: [guestGuard],
    title: 'Логин — MoodTrack'
  },
  {
    path: '',
    component: SidebarComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'calendar' },
      {
        path: 'profile',
        loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent),
        title: 'Профиль — MoodTrack'
      },
      {
        path: 'profile/edit',
        loadComponent: () => import('./profile-edit/profile-edit.component').then(m => m.ProfileEditComponent),
        title: 'Редактирование профиля — MoodTrack'
      },
      {
        path: 'calendar',
        loadComponent: () => import('./calendar/calendar.component').then(m => m.CalendarComponent),
        title: 'Календарь — MoodTrack'
      },
      {
        path: 'notes',
        loadComponent: () => import('./notes/notes.component').then(m => m.NotesComponent),
        title: 'Записи — MoodTrack'
      },
    ],
  },

  { path: '**', component: NotFoundComponent, title: '404 — MoodTrack' },
];
