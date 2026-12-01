import { signalStore, withMethods } from '@ngrx/signals';
import { withStoreRouter } from '../../../shared/signal-store';
import { withCourtAndBusinessType } from './with-court-and-business-type.feature';

export const CreateWeekCommencingStore = signalStore(
  withStoreRouter(),
  withCourtAndBusinessType(),
  withMethods((store) => ({
    resetState: () => {
      store.clearCourtAndBusinessType();
    }
  }))
);
