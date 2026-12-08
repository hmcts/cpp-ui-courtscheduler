import { TestBed } from '@angular/core/testing';
import { signalStore } from '@ngrx/signals';
import { mockWeekCommencingSessionDetails } from '../../../../shared/mocks/mocks';
import { withSessionDetails } from '../with-session-details.feature';

const TestStore = signalStore(withSessionDetails());

type SessionDetailsTestStore = InstanceType<typeof TestStore>;

describe('withSessionDetails', () => {
  let store: SessionDetailsTestStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TestStore],
      teardown: { destroyAfterEach: false }
    });

    store = TestBed.inject(TestStore);
  });

  describe('initial state', () => {
    it('should have no session details', () => {
      expect.assertions(1);
      expect(store.sessionDetails()).toBeNull();
    });
  });

  describe('hasSessionDetails computed', () => {
    it('should return false when no session details are set', () => {
      expect.assertions(1);
      expect(store.hasSessionDetails()).toBe(false);
    });

    it('should return true when session details are set', () => {
      expect.assertions(1);
      store.setSessionDetails(mockWeekCommencingSessionDetails);
      expect(store.hasSessionDetails()).toBe(true);
    });
  });

  describe('setSessionDetails', () => {
    it('should update sessionDetails', () => {
      expect.assertions(1);

      store.setSessionDetails(mockWeekCommencingSessionDetails);

      expect(store.sessionDetails()).toEqual(mockWeekCommencingSessionDetails);
    });
  });

  describe('clearSessionDetails', () => {
    it('should reset sessionDetails to null', () => {
      expect.assertions(1);
      store.setSessionDetails(mockWeekCommencingSessionDetails);

      store.clearSessionDetails();

      expect(store.sessionDetails()).toBeNull();
    });
  });
});
