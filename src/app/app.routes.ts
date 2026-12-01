import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'resources',
    pathMatch: 'full'
  },
  {
    path: 'resources',
    loadComponent: () =>
      import('./features/resources/pages/resources/resources.component')
        .then(m => m.ResourcesComponent)
  }
];