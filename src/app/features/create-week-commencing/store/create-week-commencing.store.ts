import { signalStore, withMethods } from '@ngrx/signals';
import { OrganisationUnit, RotaBusinessType } from '@cpp/reference-data';
import { withErrorHandlerAdapter, withStoreRouter } from '../../../shared/signal-store';
import { withCourtAndBusinessType } from './with-court-and-business-type.feature';
import { withCreateWeekCommencingSessions } from './with-create-week-commencing-sessions.feature';
import { withSessionDetails } from './with-session-details.feature';

export const CreateWeekCommencingStore = signalStore(
  withStoreRouter(),
  withErrorHandlerAdapter(),
  withCourtAndBusinessType(),
  withSessionDetails(),
  withCreateWeekCommencingSessions(),
  withMethods((store) => ({
    // Selecting a court and business type starts a new journey, so session details are blank
    selectCourtAndBusinessType: (
      courtCentre: OrganisationUnit,
      businessType: RotaBusinessType | null
    ) => {
      store.clearSessionDetails();
      store.setCourtAndBusinessType(courtCentre, businessType);
    },
    resetState: () => {
      store.clearCourtAndBusinessType();
      store.clearSessionDetails();
      store.resetCreateSessions();
    }
  }))
);
