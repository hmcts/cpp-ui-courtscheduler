import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { OrganisationUnit, RotaBusinessType } from '@cpp/reference-data';
import { Subject, of, throwError } from 'rxjs';
import {
  mockCrownCourtCentre,
  mockCrownDurationBusinessType,
  mockWeekCommencingSessionDetails
} from '../../../../shared/mocks/mocks';
import { WeekCommencingSessionDetails } from '../../model/create-week-commencing.model';
import { CreateWeekCommencingService } from '../../services/create-week-commencing.service';
import { withCreateWeekCommencingSessions } from '../with-create-week-commencing-sessions.feature';

const handleError = jest.fn();

const TestStore = signalStore(
  withState({
    courtCentre: mockCrownCourtCentre as OrganisationUnit | null,
    businessType: mockCrownDurationBusinessType as RotaBusinessType | null,
    sessionDetails: mockWeekCommencingSessionDetails as WeekCommencingSessionDetails | null
  }),
  withMethods((store) => ({
    handleError,
    setSessionDetailsForTest: (sessionDetails: WeekCommencingSessionDetails | null) =>
      patchState(store, { sessionDetails })
  })),
  withCreateWeekCommencingSessions()
);

type CreateWeekCommencingSessionsTestStore = InstanceType<typeof TestStore>;

const createBadRequest = (error: unknown) =>
  new HttpErrorResponse({ status: 400, statusText: 'Bad Request', error });

describe('withCreateWeekCommencingSessions', () => {
  let store: CreateWeekCommencingSessionsTestStore;
  let service: { createWeekCommencingSessions: jest.Mock };

  beforeEach(() => {
    service = { createWeekCommencingSessions: jest.fn().mockReturnValue(of({})) };

    TestBed.configureTestingModule({
      providers: [TestStore, { provide: CreateWeekCommencingService, useValue: service }],
      teardown: { destroyAfterEach: false }
    });

    store = TestBed.inject(TestStore);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('initial state', () => {
    it('should not be creating or have created sessions and have no submission error', () => {
      expect.assertions(3);
      expect(store.isCreatingSessions()).toBe(false);
      expect(store.isSessionsCreated()).toBe(false);
      expect(store.submissionError()).toBeNull();
    });
  });

  describe('createSessionsPayload computed', () => {
    it('should map the selections to the API payload with capacity in minutes', () => {
      expect.assertions(1);
      expect(store.createSessionsPayload()).toEqual({
        courtCentreId: mockCrownCourtCentre.id,
        businessType: mockCrownDurationBusinessType.typeCode,
        startDate: '2026-12-07',
        endDate: '2027-12-26',
        capacityInMinutes: 1800,
        isOverbookingAllowed: false
      });
    });

    it('should return null when session details are not set', () => {
      expect.assertions(1);
      store.setSessionDetailsForTest(null);
      expect(store.createSessionsPayload()).toBeNull();
    });
  });

  describe('createSessions', () => {
    it('should create the sessions and call onCreateSuccess', () => {
      expect.assertions(4);
      const onCreateSuccess = jest.fn();

      store.createSessions({ onCreateSuccess });

      expect(service.createWeekCommencingSessions).toHaveBeenCalledWith(
        store.createSessionsPayload()
      );
      expect(onCreateSuccess).toHaveBeenCalled();
      expect(store.isCreatingSessions()).toBe(false);
      expect(store.isSessionsCreated()).toBe(true);
    });

    it('should be creating sessions while the request is in progress', () => {
      expect.assertions(2);
      const response = new Subject<unknown>();
      service.createWeekCommencingSessions.mockReturnValue(response);

      store.createSessions({ onCreateSuccess: jest.fn() });
      expect(store.isCreatingSessions()).toBe(true);

      response.next({});
      response.complete();
      expect(store.isCreatingSessions()).toBe(false);
    });

    it('should set the submission error from a validation error', () => {
      expect.assertions(5);
      const onCreateSuccess = jest.fn();
      service.createWeekCommencingSessions.mockReturnValue(
        throwError(() =>
          createBadRequest(JSON.stringify({ error: 'Session to be added has a duplicate' }))
        )
      );

      store.createSessions({ onCreateSuccess });

      expect(store.submissionError()).toBe('Session to be added has a duplicate');
      expect(onCreateSuccess).not.toHaveBeenCalled();
      expect(handleError).not.toHaveBeenCalled();
      expect(store.isCreatingSessions()).toBe(false);
      expect(store.isSessionsCreated()).toBe(false);
    });

    it('should clear a previous submission error when creating sessions again', () => {
      expect.assertions(1);
      service.createWeekCommencingSessions.mockReturnValueOnce(
        throwError(() => createBadRequest({ error: 'Session to be added has a duplicate' }))
      );
      store.createSessions({ onCreateSuccess: jest.fn() });

      store.createSessions({ onCreateSuccess: jest.fn() });

      expect(store.submissionError()).toBeNull();
    });

    it.each([
      ['a bad request that is not JSON', createBadRequest('Bad Request')],
      ['a bad request without an error message', createBadRequest({})],
      [
        'a server error',
        new HttpErrorResponse({ status: 500, statusText: 'Internal Server Error' })
      ]
    ])('should call handleError for %s', (_, error) => {
      expect.assertions(2);
      service.createWeekCommencingSessions.mockReturnValue(throwError(() => error));

      store.createSessions({ onCreateSuccess: jest.fn() });

      expect(handleError).toHaveBeenCalledWith(error);
      expect(store.submissionError()).toBeNull();
    });
  });

  describe('resetCreateSessions', () => {
    it('should reset the created sessions and submission error', () => {
      expect.assertions(2);
      store.createSessions({ onCreateSuccess: jest.fn() });

      store.resetCreateSessions();

      expect(store.isSessionsCreated()).toBe(false);
      expect(store.submissionError()).toBeNull();
    });
  });

  describe('clearSubmissionError', () => {
    it('should clear the submission error', () => {
      expect.assertions(1);
      service.createWeekCommencingSessions.mockReturnValue(
        throwError(() => createBadRequest({ error: 'Session to be added has a duplicate' }))
      );
      store.createSessions({ onCreateSuccess: jest.fn() });

      store.clearSubmissionError();

      expect(store.submissionError()).toBeNull();
    });
  });
});
