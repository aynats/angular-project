import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { NotFoundComponent } from './not-found/not-found.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent, title: 'Логин — MoodTrack' },
  { path: 'app-not-found', component: NotFoundComponent, title: '404 — MoodTrack' },
  { path: '**', redirectTo: 'app-not-found' },
];
