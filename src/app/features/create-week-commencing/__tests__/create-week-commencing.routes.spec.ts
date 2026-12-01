import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot
} from '@angular/router';
import { OrganisationUnitsGuard, RotaBusinessTypesGuard } from '@cpp/reference-data';
import {
  createWeekCommencingRoutes,
  CreateWeekCommencingRoutes
} from '../create-week-commencing.routes';
import { CreateWeekCommencingStore } from '../store/create-week-commencing.store';
import { SelectCourtBusinessTypeContainer } from '../containers/select-court-business-type/select-court-business-type.container';
import { SessionDetailsContainer } from '../containers/session-details/session-details.container';

describe('createWeekCommencingRoutes', () => {
  const selectCourtBusinessTypeRoute = createWeekCommencingRoutes.find((r) => r.path === '');
  const sessionDetailsRoute = createWeekCommencingRoutes.find(
    (r) => r.path === CreateWeekCommencingRoutes.SESSION_DETAILS
  );

  it('should define routes with correct paths and guards', () => {
    expect.assertions(4);

    expect(createWeekCommencingRoutes).toHaveLength(2);
    expect(selectCourtBusinessTypeRoute!.canActivate).toEqual([
      OrganisationUnitsGuard,
      RotaBusinessTypesGuard
    ]);
    expect(sessionDetailsRoute).toBeDefined();
    expect(sessionDetailsRoute!.canActivate).toHaveLength(1);
  });

  it('select court and business type route loadComponent should resolve SelectCourtBusinessTypeContainer', async () => {
    expect.assertions(1);
    const Resolved = await selectCourtBusinessTypeRoute!.loadComponent!();
    expect(Resolved).toBe(SelectCourtBusinessTypeContainer);
  });

  it('session details route loadComponent should resolve SessionDetailsContainer', async () => {
    expect.assertions(1);
    const Resolved = await sessionDetailsRoute!.loadComponent!();
    expect(Resolved).toBe(SessionDetailsContainer);
  });

  describe('session details guard', () => {
    let mockRouter: { navigate: jest.Mock };
    const hasCourtAndBusinessType = signal(false);
    const guard = sessionDetailsRoute!.canActivate![0] as CanActivateFn;
    const runGuard = () =>
      TestBed.runInInjectionContext(() =>
        guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
      );

    beforeEach(() => {
      mockRouter = { navigate: jest.fn() };

      TestBed.configureTestingModule({
        providers: [
          { provide: Router, useValue: mockRouter },
          { provide: CreateWeekCommencingStore, useValue: { hasCourtAndBusinessType } }
        ],
        teardown: { destroyAfterEach: false }
      });
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should allow activation when a court and business type are selected', () => {
      expect.assertions(2);
      hasCourtAndBusinessType.set(true);

      expect(runGuard()).toBe(true);
      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should navigate to the stale session page when no court and business type are selected', () => {
      expect.assertions(2);
      hasCourtAndBusinessType.set(false);

      expect(runGuard()).toBe(false);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/stale-session'], {
        state: {
          redirectLink: '/create-week-commencing',
          redirectLabel: 'Create week commencing sessions'
        }
      });
    });
  });
});
