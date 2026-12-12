import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { LayoutComponent } from './layout/layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ClientsComponent } from './clients/clients.component';
import { ProfileComponent } from './profile/profile.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { CvResultsComponent } from './cv-results/cv-results.component';
import { HologramSetupComponent } from './hologram-setup/hologram-setup.component';
import { HologramEvaluationsComponent } from './hologram-evaluations/hologram-evaluations.component';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'clients', component: ClientsComponent },
      { path: 'profile', component: ProfileComponent },
      { path: 'notifications', component: NotificationsComponent },
      { path: 'cv-results', component: CvResultsComponent },
      { path: 'hologram-setup', component: HologramSetupComponent },
      { path: 'hologram-evaluations', component: HologramEvaluationsComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
