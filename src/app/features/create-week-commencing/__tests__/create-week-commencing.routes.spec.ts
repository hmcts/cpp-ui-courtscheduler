import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  CanDeactivateFn,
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
import { SummaryContainer } from '../containers/summary/summary.container';
import { ConfirmationContainer } from '../containers/confirmation/confirmation.container';

describe('createWeekCommencingRoutes', () => {
  const selectCourtBusinessTypeRoute = createWeekCommencingRoutes.find((r) => r.path === '');
  const sessionDetailsRoute = createWeekCommencingRoutes.find(
    (r) => r.path === CreateWeekCommencingRoutes.SESSION_DETAILS
  );
  const summaryRoute = createWeekCommencingRoutes.find(
    (r) => r.path === CreateWeekCommencingRoutes.SUMMARY
  );
  const confirmationRoute = createWeekCommencingRoutes.find(
    (r) => r.path === CreateWeekCommencingRoutes.CONFIRMATION
  );

  it('should define routes with correct paths and guards', () => {
    expect.assertions(9);

    expect(createWeekCommencingRoutes).toHaveLength(4);
    expect(selectCourtBusinessTypeRoute!.canActivate).toEqual([
      OrganisationUnitsGuard,
      RotaBusinessTypesGuard
    ]);
    expect(sessionDetailsRoute).toBeDefined();
    expect(sessionDetailsRoute!.canActivate).toHaveLength(1);
    expect(summaryRoute).toBeDefined();
    expect(summaryRoute!.canActivate).toHaveLength(1);
    expect(confirmationRoute).toBeDefined();
    expect(confirmationRoute!.canActivate).toHaveLength(1);
    expect(confirmationRoute!.canDeactivate).toHaveLength(1);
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

  it('summary route loadComponent should resolve SummaryContainer', async () => {
    expect.assertions(1);
    const Resolved = await summaryRoute!.loadComponent!();
    expect(Resolved).toBe(SummaryContainer);
  });

  it('confirmation route loadComponent should resolve ConfirmationContainer', async () => {
    expect.assertions(1);
    const Resolved = await confirmationRoute!.loadComponent!();
    expect(Resolved).toBe(ConfirmationContainer);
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

  describe('summary guard', () => {
    let mockRouter: { navigate: jest.Mock };
    const hasCourtAndBusinessType = signal(false);
    const hasSessionDetails = signal(false);
    const guard = summaryRoute!.canActivate![0] as CanActivateFn;
    const runGuard = () =>
      TestBed.runInInjectionContext(() =>
        guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
      );

    beforeEach(() => {
      mockRouter = { navigate: jest.fn() };

      TestBed.configureTestingModule({
        providers: [
          { provide: Router, useValue: mockRouter },
          {
            provide: CreateWeekCommencingStore,
            useValue: { hasCourtAndBusinessType, hasSessionDetails }
          }
        ],
        teardown: { destroyAfterEach: false }
      });
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should allow activation when court, business type and session details are set', () => {
      expect.assertions(2);
      hasCourtAndBusinessType.set(true);
      hasSessionDetails.set(true);

      expect(runGuard()).toBe(true);
      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should navigate to the stale session page when no session details are set', () => {
      expect.assertions(2);
      hasCourtAndBusinessType.set(true);
      hasSessionDetails.set(false);

      expect(runGuard()).toBe(false);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/stale-session'], {
        state: {
          redirectLink: '/create-week-commencing',
          redirectLabel: 'Create week commencing sessions'
        }
      });
    });
  });

  describe('confirmation guard', () => {
    let mockRouter: { navigate: jest.Mock };
    const isSessionsCreated = signal(false);
    const guard = confirmationRoute!.canActivate![0] as CanActivateFn;
    const runGuard = () =>
      TestBed.runInInjectionContext(() =>
        guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
      );

    beforeEach(() => {
      mockRouter = { navigate: jest.fn() };

      TestBed.configureTestingModule({
        providers: [
          { provide: Router, useValue: mockRouter },
          { provide: CreateWeekCommencingStore, useValue: { isSessionsCreated } }
        ],
        teardown: { destroyAfterEach: false }
      });
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should allow activation when the sessions have been created', () => {
      expect.assertions(2);
      isSessionsCreated.set(true);

      expect(runGuard()).toBe(true);
      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should navigate to the stale session page when the sessions have not been created', () => {
      expect.assertions(2);
      isSessionsCreated.set(false);

      expect(runGuard()).toBe(false);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/stale-session'], {
        state: {
          redirectLink: '/create-week-commencing',
          redirectLabel: 'Create week commencing sessions'
        }
      });
    });
  });

  describe('confirmation deactivate guard', () => {
    const resetState = jest.fn();
    const guard = confirmationRoute!.canDeactivate![0] as CanDeactivateFn<unknown>;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [{ provide: CreateWeekCommencingStore, useValue: { resetState } }],
        teardown: { destroyAfterEach: false }
      });
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should reset the journey and allow leaving the confirmation page', () => {
      expect.assertions(2);

      const result = TestBed.runInInjectionContext(() =>
        guard(
          {},
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          {} as RouterStateSnapshot
        )
      );

      expect(result).toBe(true);
      expect(resetState).toHaveBeenCalled();
    });
  });
});
