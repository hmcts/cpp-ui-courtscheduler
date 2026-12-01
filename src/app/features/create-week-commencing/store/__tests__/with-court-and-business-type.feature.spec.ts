import { TestBed } from '@angular/core/testing';
import { signalStore } from '@ngrx/signals';
import {
  mockCrownCourtCentre,
  mockCrownDurationBusinessType
} from '../../../../shared/mocks/mocks';
import { withCourtAndBusinessType } from '../with-court-and-business-type.feature';

const TestStore = signalStore(withCourtAndBusinessType());

type CourtAndBusinessTypeTestStore = InstanceType<typeof TestStore>;

describe('withCourtAndBusinessType', () => {
  let store: CourtAndBusinessTypeTestStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TestStore],
      teardown: { destroyAfterEach: false }
    });

    store = TestBed.inject(TestStore);
  });

  describe('initial state', () => {
    it('should have no court centre or business type', () => {
      expect.assertions(2);
      expect(store.courtCentre()).toBeNull();
      expect(store.businessType()).toBeNull();
    });
  });

  describe('hasCourtAndBusinessType computed', () => {
    it('should return false when nothing is selected', () => {
      expect.assertions(1);
      expect(store.hasCourtAndBusinessType()).toBe(false);
    });

    it('should return true when a court centre and business type are selected', () => {
      expect.assertions(1);
      store.setCourtAndBusinessType(mockCrownCourtCentre, mockCrownDurationBusinessType);
      expect(store.hasCourtAndBusinessType()).toBe(true);
    });
  });

  describe('businessTypeLabel computed', () => {
    it('should return null when no business type is selected', () => {
      expect.assertions(1);
      expect(store.businessTypeLabel()).toBeNull();
    });

    it('should return the business type description', () => {
      expect.assertions(1);
      store.setCourtAndBusinessType(mockCrownCourtCentre, mockCrownDurationBusinessType);
      expect(store.businessTypeLabel()).toBe(mockCrownDurationBusinessType.typeDescription);
    });
  });

  describe('setCourtAndBusinessType', () => {
    it('should update courtCentre and businessType', () => {
      expect.assertions(2);

      store.setCourtAndBusinessType(mockCrownCourtCentre, mockCrownDurationBusinessType);

      expect(store.courtCentre()).toEqual(mockCrownCourtCentre);
      expect(store.businessType()).toEqual(mockCrownDurationBusinessType);
    });
  });

  describe('clearCourtAndBusinessType', () => {
    it('should reset courtCentre and businessType to null', () => {
      expect.assertions(2);
      store.setCourtAndBusinessType(mockCrownCourtCentre, mockCrownDurationBusinessType);

      store.clearCourtAndBusinessType();

      expect(store.courtCentre()).toBeNull();
      expect(store.businessType()).toBeNull();
    });
  });
});
