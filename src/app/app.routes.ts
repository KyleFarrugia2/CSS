import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'records',
    loadComponent: () => import('./components/record-list/record-list.component').then(m => m.RecordListComponent),
    canActivate: [authGuard, roleGuard],
    data: { permission: 'view' }
  },
  {
    path: 'records/:id',
    loadComponent: () => import('./components/record-details/record-details.component').then(m => m.RecordDetailsComponent),
    canActivate: [authGuard, roleGuard],
    data: { permission: 'view' }
  },
  {
    path: 'records/:id/edit',
    loadComponent: () => import('./components/update-record/update-record.component').then(m => m.UpdateRecordComponent),
    canActivate: [authGuard, roleGuard],
    data: { permission: 'update' }
  },
  {
    path: 'add-record',
    loadComponent: () => import('./components/add-record/add-record.component').then(m => m.AddRecordComponent),
    canActivate: [authGuard, roleGuard],
    data: { permission: 'add' }
  },
  {
    path: '',
    redirectTo: '/records',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: '/records'
  }
];






