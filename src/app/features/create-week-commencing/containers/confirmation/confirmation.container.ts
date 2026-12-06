import { Component, computed, inject } from '@angular/core';
import { PdkButton } from '@cpp/pdk';
import { CourtSchedulerRoutes } from '../../../../app-routes';
import { ConfirmationActionBannerComponent } from '../../../../shared/components/confirmation-action-banner/confirmation-action-banner.component';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';

@Component({
  selector: 'confirmation-container',
  template: `
    <confirmation-action-banner title="Sessions added" [message]="successMessage()">
      <button
        type="button"
        pdk-button
        (click)="handleCreateNewSessions()"
        data-test-id="create-new-sessions-button"
      >
        Create new week commencing sessions
      </button>
    </confirmation-action-banner>
  `,
  imports: [ConfirmationActionBannerComponent, PdkButton]
})
export class ConfirmationContainer {
  readonly store = inject(CreateWeekCommencingStore);

  readonly successMessage = computed(
    () =>
      `Week commencing sessions added to ${this.store.courtCentre()!.oucodeL3Name} for ${this.store.businessTypeLabel()}`
  );

  handleCreateNewSessions(): void {
    this.store.navigateTo([`/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`]);
  }
}
