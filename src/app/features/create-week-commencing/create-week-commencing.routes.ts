import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { OrganisationUnitsGuard, RotaBusinessTypesGuard } from '@cpp/reference-data';
import { staleSessionGuardFactory } from '../../shared/guards/stale-session.guard';
import { CourtSchedulerRoutes } from '../../app-routes';
import { CreateWeekCommencingStore } from './store/create-week-commencing.store';

export enum CreateWeekCommencingRoutes {
  SESSION_DETAILS = 'session-details',
  SUMMARY = 'summary'
}

const hasCourtAndBusinessType = staleSessionGuardFactory(
  () => inject(CreateWeekCommencingStore).hasCourtAndBusinessType(),
  `/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`,
  'Create week commencing sessions'
);

const hasSessionDetails = staleSessionGuardFactory(
  () => {
    const store = inject(CreateWeekCommencingStore);
    return store.hasCourtAndBusinessType() && store.hasSessionDetails();
  },
  `/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`,
  'Create week commencing sessions'
);

export const createWeekCommencingRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [OrganisationUnitsGuard, RotaBusinessTypesGuard],
    loadComponent: () =>
      import('./containers/select-court-business-type/select-court-business-type.container').then(
        (c) => c.SelectCourtBusinessTypeContainer
      ),
    data: {
      title: 'Create week commencing sessions | Common Platform'
    }
  },
  {
    path: CreateWeekCommencingRoutes.SESSION_DETAILS,
    canActivate: [hasCourtAndBusinessType],
    loadComponent: () =>
      import('./containers/session-details/session-details.container').then(
        (c) => c.SessionDetailsContainer
      ),
    data: {
      title: 'Week commencing sessions | Common Platform'
    }
  },
  {
    path: CreateWeekCommencingRoutes.SUMMARY,
    canActivate: [hasSessionDetails],
    loadComponent: () =>
      import('./containers/summary/summary.container').then((c) => c.SummaryContainer),
    data: {
      title: 'Week commencing sessions summary | Common Platform'
    }
  }
];
