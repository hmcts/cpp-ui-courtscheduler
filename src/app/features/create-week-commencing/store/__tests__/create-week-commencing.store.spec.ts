import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { throwError } from 'rxjs';
import {
  mockCrownCourtCentre,
  mockCrownDurationBusinessType,
  mockWeekCommencingSessionDetails
} from '../../../../shared/mocks/mocks';
import { ExtractSignalStoreFeatureResult } from '../../../../shared/types/signal-test-types';
import { CreateWeekCommencingService } from '../../services/create-week-commencing.service';
import { CreateWeekCommencingStore } from '../create-week-commencing.store';

describe('CreateWeekCommencingStore', () => {
  let store: ExtractSignalStoreFeatureResult<typeof CreateWeekCommencingStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CreateWeekCommencingStore,
        provideRouter([]),
        provideMockStore(),
        {
          provide: CreateWeekCommencingService,
          useValue: {
            createWeekCommencingSessions: jest.fn().mockReturnValue(
              throwError(
                () =>
                  new HttpErrorResponse({
                    status: 400,
                    error: { error: 'Session to be added has a duplicate' }
                  })
              )
            )
          }
        }
      ],
      teardown: { destroyAfterEach: false }
    });

    store = TestBed.inject(CreateWeekCommencingStore);
  });

  it('should compose router, error handler, court and business type, session details and create sessions features', () => {
    expect.assertions(6);
    expect(typeof store.navigateTo).toBe('function');
    expect(typeof store.handleError).toBe('function');
    expect(typeof store.setCourtAndBusinessType).toBe('function');
    expect(store.hasCourtAndBusinessType()).toBe(false);
    expect(store.hasSessionDetails()).toBe(false);
    expect(typeof store.createSessions).toBe('function');
  });

  describe('selectCourtAndBusinessType', () => {
    it('should store the court and business type and clear session details', () => {
      expect.assertions(3);
      store.setSessionDetails(mockWeekCommencingSessionDetails);

      store.selectCourtAndBusinessType(mockCrownCourtCentre, mockCrownDurationBusinessType);

      expect(store.courtCentre()).toEqual(mockCrownCourtCentre);
      expect(store.businessType()).toEqual(mockCrownDurationBusinessType);
      expect(store.sessionDetails()).toBeNull();
    });
  });

  describe('resetState', () => {
    it('should clear the court, business type, session details and submission error', () => {
      expect.assertions(5);
      store.setCourtAndBusinessType(mockCrownCourtCentre, mockCrownDurationBusinessType);
      store.setSessionDetails(mockWeekCommencingSessionDetails);
      store.createSessions({ onCreateSuccess: jest.fn() });
      expect(store.submissionError()).toBe('Session to be added has a duplicate');

      store.resetState();

      expect(store.courtCentre()).toBeNull();
      expect(store.businessType()).toBeNull();
      expect(store.sessionDetails()).toBeNull();
      expect(store.submissionError()).toBeNull();
    });
  });
});
