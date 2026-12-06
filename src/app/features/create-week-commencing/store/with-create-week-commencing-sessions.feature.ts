import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStoreFeature,
  type,
  withComputed,
  withMethods,
  withState
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { OrganisationUnit, RotaBusinessType } from '@cpp/reference-data';
import { finalize, pipe, switchMap, tap } from 'rxjs';
import {
  CreateWeekCommencingSessionsPayload,
  MINUTES_PER_DAY,
  WeekCommencingSessionDetails
} from '../model/create-week-commencing.model';
import { CreateWeekCommencingService } from '../services/create-week-commencing.service';

export interface CreateWeekCommencingSessionsState {
  isCreatingSessions: boolean;
  isSessionsCreated: boolean;
  submissionError: string | null;
}

type BaseDependencyState = {
  courtCentre: OrganisationUnit | null;
  businessType: RotaBusinessType | null;
  sessionDetails: WeekCommencingSessionDetails | null;
};

type BaseDependencyMethods = {
  handleError: (error: HttpErrorResponse) => void;
};

const initialState: CreateWeekCommencingSessionsState = {
  isCreatingSessions: false,
  isSessionsCreated: false,
  submissionError: null
};

const getValidationErrorMessage = (error: HttpErrorResponse): string | null => {
  if (error.status !== HttpStatusCode.BadRequest) {
    return null;
  }
  try {
    const body = typeof error.error === 'string' ? JSON.parse(error.error) : error.error;
    return body?.error ?? null;
  } catch {
    return null;
  }
};

// unused generic required due to TypeScript limitation with typed signalStoreFeature dependencies
// see: https://ngrx.io/guide/signals/signal-store/custom-store-features#known-typescript-issues
export function withCreateWeekCommencingSessions<_>() {
  return signalStoreFeature(
    {
      state: type<BaseDependencyState>(),
      methods: type<BaseDependencyMethods>()
    },
    withState<CreateWeekCommencingSessionsState>(initialState),
    withComputed(({ courtCentre, businessType, sessionDetails }) => ({
      createSessionsPayload: computed<CreateWeekCommencingSessionsPayload | null>(() => {
        const court = courtCentre();
        const selectedBusinessType = businessType();
        const details = sessionDetails();
        if (!court || !selectedBusinessType || !details) {
          return null;
        }
        return {
          courtCentreId: court.id,
          businessType: selectedBusinessType.typeCode,
          startDate: details.startDate,
          endDate: details.endDate,
          capacityInMinutes: details.capacityDays * MINUTES_PER_DAY,
          isOverbookingAllowed: details.isOverbookingAllowed
        };
      })
    })),
    withMethods((store, service = inject(CreateWeekCommencingService)) => ({
      createSessions: rxMethod<{ onCreateSuccess: () => void }>(
        pipe(
          tap(() => patchState(store, { isCreatingSessions: true, submissionError: null })),
          switchMap(({ onCreateSuccess }) =>
            service.createWeekCommencingSessions(store.createSessionsPayload()).pipe(
              tapResponse({
                next: () => {
                  patchState(store, { isSessionsCreated: true });
                  onCreateSuccess();
                },
                error: (error: HttpErrorResponse) => {
                  const submissionError = getValidationErrorMessage(error);
                  if (submissionError) {
                    patchState(store, { submissionError });
                    return;
                  }
                  store.handleError(error);
                }
              }),
              finalize(() => patchState(store, { isCreatingSessions: false }))
            )
          )
        )
      ),
      clearSubmissionError: () => {
        patchState(store, { submissionError: null });
      },
      resetCreateSessions: () => {
        patchState(store, initialState);
      }
    }))
  );
}
