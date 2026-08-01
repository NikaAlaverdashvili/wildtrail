import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
        title: 'WildTrail',
      },
      {
        path: 'map',
        loadComponent: () => import('./features/map/map').then((m) => m.MapPage),
        title: 'WildTrail — Map',
      },
      {
        path: 'tracking',
        loadComponent: () => import('./features/tracking/tracking').then((m) => m.Tracking),
        title: 'WildTrail — Tracking',
      },
      {
        path: 'trails',
        loadComponent: () => import('./features/trails/trails-list/trails-list').then((m) => m.TrailsList),
        title: 'WildTrail — Trails',
      },
      {
        path: 'trails/:id',
        loadComponent: () => import('./features/trails/trail-detail/trail-detail').then((m) => m.TrailDetail),
        title: 'WildTrail — Trail',
      },
      {
        path: 'weather',
        loadComponent: () => import('./features/weather/weather').then((m) => m.Weather),
        title: 'WildTrail — Weather',
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile').then((m) => m.Profile),
        canActivate: [authGuard],
        title: 'WildTrail — Profile',
      },
      {
        path: 'profile/login',
        loadComponent: () => import('./features/profile/login/login').then((m) => m.Login),
        title: 'WildTrail — Log in',
      },
      {
        path: 'profile/register',
        loadComponent: () => import('./features/profile/register/register').then((m) => m.Register),
        title: 'WildTrail — Register',
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
        title: 'WildTrail — Settings',
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
