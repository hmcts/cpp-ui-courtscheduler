import { computed } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  withComputed,
  withMethods,
  withState
} from '@ngrx/signals';
import { WeekCommencingSessionDetails } from '../model/create-week-commencing.model';

export interface SessionDetailsState {
  sessionDetails: WeekCommencingSessionDetails | null;
}

const initialState: SessionDetailsState = {
  sessionDetails: null
};

export function withSessionDetails() {
  return signalStoreFeature(
    withState<SessionDetailsState>(initialState),
    withComputed(({ sessionDetails }) => ({
      hasSessionDetails: computed(() => !!sessionDetails())
    })),
    withMethods((store) => ({
      setSessionDetails: (sessionDetails: WeekCommencingSessionDetails) => {
        patchState(store, { sessionDetails });
      },
      clearSessionDetails: () => {
        patchState(store, initialState);
      }
    }))
  );
}
