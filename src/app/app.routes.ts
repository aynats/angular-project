import { Routes } from '@angular/router';
import { NotFoundComponent } from './not-found/not-found.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.component').then((m) => m.LoginComponent),
    title: 'Логин — MoodTrack'
  }, //canActivate: [guestGuard]
  {
    path: '',
    component: SidebarComponent,
    //canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'profile' },
      { path: 'profile',
        loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent),
        title: 'Профиль — MoodTrack'
      },
      { path: 'calendar',
        loadComponent: () => import('./calendar/calendar.component').then(m => m.CalendarComponent),
        title: 'Календарь — MoodTrack'
      },
      { path: 'notes',
        loadComponent: () => import('./notes/notes.component').then(m => m.NotesComponent),
        title: 'Календарь — MoodTrack'
      },
    ],
  },

  { path: '**', component: NotFoundComponent, title: '404 — MoodTrack' },
];
