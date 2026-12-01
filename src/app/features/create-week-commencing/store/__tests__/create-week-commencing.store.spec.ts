import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  mockCrownCourtCentre,
  mockCrownDurationBusinessType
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

  it('should compose router and court and business type features', () => {
    expect.assertions(3);
    expect(typeof store.navigateTo).toBe('function');
    expect(typeof store.setCourtAndBusinessType).toBe('function');
    expect(store.hasCourtAndBusinessType()).toBe(false);
  });

  describe('resetState', () => {
    it('should clear the selected court centre and business type', () => {
      expect.assertions(3);
      store.setCourtAndBusinessType(mockCrownCourtCentre, mockCrownDurationBusinessType);

      store.resetState();

      expect(store.courtCentre()).toBeNull();
      expect(store.businessType()).toBeNull();
      expect(store.hasCourtAndBusinessType()).toBe(false);
    });
  });
});
