import { Component, inject } from '@angular/core';
import { PdkBackLink, PdkGrid, PdkMarginDirective, PdkTypographyDirective } from '@cpp/pdk';
import { CourtSchedulerRoutes } from '../../../../app-routes';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';

/**
 * Placeholder destination for the "Continue" action of SPRDT-1551.
 * The session details form is delivered by SPRDT-1589.
 */
@Component({
  selector: 'session-details-container',
  template: `
    <div>
      <a pdk-back-link pdk-margin-top="0" (click)="handleBackLink()" href="javascript:void(0);"
        >Back</a
      >
    </div>
    <pdk-grid container>
      <pdk-grid full>
        <h1 pdk-typography="heading-xlarge" data-test-id="session-details-heading">
          Week commencing sessions for {{ store.businessTypeLabel() }}
        </h1>
      </pdk-grid>
    </pdk-grid>
  `,
  imports: [PdkBackLink, PdkGrid, PdkMarginDirective, PdkTypographyDirective]
})
export class SessionDetailsContainer {
  readonly store = inject(CreateWeekCommencingStore);

  handleBackLink(): void {
    this.store.navigateTo([`/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`]);
  }
}
