import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login/login.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent, title: 'Логин — MoodTracker' },
  { path: '**', redirectTo: 'login' },
];
