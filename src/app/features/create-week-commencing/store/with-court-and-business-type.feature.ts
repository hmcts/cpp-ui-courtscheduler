import { computed } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  withComputed,
  withMethods,
  withState
} from '@ngrx/signals';
import { OrganisationUnit, RotaBusinessType } from '@cpp/reference-data';

export interface CourtAndBusinessTypeState {
  courtCentre: OrganisationUnit | null;
  businessType: RotaBusinessType | null;
}

const initialState: CourtAndBusinessTypeState = {
  courtCentre: null,
  businessType: null
};

export function withCourtAndBusinessType() {
  return signalStoreFeature(
    withState<CourtAndBusinessTypeState>(initialState),
    withComputed(({ courtCentre, businessType }) => ({
      hasCourtAndBusinessType: computed(() => !!courtCentre() && !!businessType()),
      businessTypeLabel: computed(() => businessType()?.typeDescription ?? null)
    })),
    withMethods((store) => ({
      setCourtAndBusinessType: (
        courtCentre: OrganisationUnit,
        businessType: RotaBusinessType | null
      ) => {
        patchState(store, { courtCentre, businessType });
      },
      clearCourtAndBusinessType: () => {
        patchState(store, initialState);
      }
    }))
  );
}
