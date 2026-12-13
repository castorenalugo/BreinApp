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
      import('./components/resources/resources')
        .then(m => m.ResourcesComponent)
  },
  {
    path: 'resources/:id',
    loadComponent: () =>
      import('./components/sections/resource-details')
        .then(m => m.ResourceDetailsComponent)
  },
  {
    path: 'quiz',
    loadComponent: () =>
      import('./components/quiz/quiz')
        .then(m => m.QuizComponent)
  },
  {
  path: 'sections/:sectionId/questions',
  loadComponent: () =>
    import('./components/questions/resource-questions')
      .then(m => m.ResourceQuestionsComponent)
}
];