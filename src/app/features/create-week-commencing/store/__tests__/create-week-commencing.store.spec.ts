import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  mockCrownCourtCentre,
  mockCrownDurationBusinessType,
  mockWeekCommencingSessionDetails
} from '../../../../shared/mocks/mocks';
import { ExtractSignalStoreFeatureResult } from '../../../../shared/types/signal-test-types';
import { CreateWeekCommencingStore } from '../create-week-commencing.store';

describe('CreateWeekCommencingStore', () => {
  let store: ExtractSignalStoreFeatureResult<typeof CreateWeekCommencingStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CreateWeekCommencingStore, provideRouter([])],
      teardown: { destroyAfterEach: false }
    });

    store = TestBed.inject(CreateWeekCommencingStore);
  });

  it('should compose router, court and business type and session details features', () => {
    expect.assertions(4);
    expect(typeof store.navigateTo).toBe('function');
    expect(typeof store.setCourtAndBusinessType).toBe('function');
    expect(store.hasCourtAndBusinessType()).toBe(false);
    expect(store.hasSessionDetails()).toBe(false);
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
    it('should clear the court, business type and session details', () => {
      expect.assertions(3);
      store.setCourtAndBusinessType(mockCrownCourtCentre, mockCrownDurationBusinessType);
      store.setSessionDetails(mockWeekCommencingSessionDetails);

      store.resetState();

      expect(store.courtCentre()).toBeNull();
      expect(store.businessType()).toBeNull();
      expect(store.sessionDetails()).toBeNull();
    });
  });
});
