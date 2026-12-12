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
      import('./features/resources/components/resources/resources')
        .then(m => m.ResourcesComponent)
  },
  {
    path: 'resources/:id',
    loadComponent: () =>
      import('./features/resources/components/resource-details/resource-details')
        .then(m => m.ResourceDetailsComponent)
  }
];