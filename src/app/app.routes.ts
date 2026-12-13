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
  },
  {
    path: 'quiz',
    loadComponent: () =>
      import('./features/quiz/components/quiz/quiz')
        .then(m => m.QuizComponent)
  },
  {
  path: 'sections/:sectionId/questions',
  loadComponent: () =>
    import('./features/resources/components/resource-questions/resource-questions')
      .then(m => m.ResourceQuestionsComponent)
}
];