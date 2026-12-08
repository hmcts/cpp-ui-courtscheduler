import { Component, inject } from '@angular/core';
import { PdkBackLink, PdkGrid, PdkMarginDirective, PdkTypographyDirective } from '@cpp/pdk';
import { CourtSchedulerRoutes } from '../../../../app-routes';
import { CreateWeekCommencingRoutes } from '../../create-week-commencing.routes';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';

/**
 * Placeholder destination for the "Continue" action of SPRDT-1589.
 * The summary is delivered by SPRDT-1590.
 */
@Component({
  selector: 'summary-container',
  template: `
    <div>
      <a pdk-back-link pdk-margin-top="0" (click)="handleBackLink()" href="javascript:void(0);"
        >Back</a
      >
    </div>
    <pdk-grid container>
      <pdk-grid full>
        <h1 pdk-typography="heading-xlarge" data-test-id="summary-heading">
          Week commencing sessions summary for {{ store.businessTypeLabel() }}
        </h1>
      </pdk-grid>
    </pdk-grid>
  `,
  imports: [PdkBackLink, PdkGrid, PdkMarginDirective, PdkTypographyDirective]
})
export class SummaryContainer {
  readonly store = inject(CreateWeekCommencingStore);

  handleBackLink(): void {
    this.store.navigateTo([
      `/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`,
      CreateWeekCommencingRoutes.SESSION_DETAILS
    ]);
  }
}
