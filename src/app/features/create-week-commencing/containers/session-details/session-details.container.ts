import { Component, inject, signal } from '@angular/core';
import {
  PdkBackLink,
  PdkErrorSummaryComponent,
  PdkGrid,
  PdkMarginDirective,
  PdkTypographyDirective,
  ValidationError
} from '@cpp/pdk';
import { CourtSchedulerRoutes } from '../../../../app-routes';
import { JourneySummaryComponent } from '../../../create-schedule/components/journey-summary/journey-summary.component';
import { SessionDetailsFormComponent } from '../../components/session-details-form/session-details-form.component';
import { CreateWeekCommencingRoutes } from '../../create-week-commencing.routes';
import { WeekCommencingSessionDetails } from '../../model/create-week-commencing.model';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';

@Component({
  selector: 'session-details-container',
  template: `
    <div>
      <a pdk-back-link pdk-margin-top="0" (click)="handleBackLink()" href="javascript:void(0);"
        >Back</a
      >
      @if (errors().length > 0) {
        <pdk-error-summary [errors]="errors()" focusOnChange pdk-margin-top="4" />
      }
    </div>
    <pdk-grid container>
      <pdk-grid full>
        <h1 pdk-typography="heading-xlarge" data-test-id="session-details-heading">
          Week commencing sessions for {{ store.businessTypeLabel() }}
        </h1>
      </pdk-grid>
      <pdk-grid two-thirds>
        <journey-summary
          [courtCentre]="store.courtCentre() ?? undefined"
          [businessTypeLabel]="store.businessTypeLabel() ?? undefined"
        />
        <session-details-form
          [initialValues]="store.sessionDetails()"
          (errors)="errors.set($event ?? [])"
          (submitForm)="handleSubmitForm($event)"
        />
      </pdk-grid>
    </pdk-grid>
  `,
  imports: [
    PdkBackLink,
    PdkErrorSummaryComponent,
    PdkGrid,
    PdkMarginDirective,
    PdkTypographyDirective,
    JourneySummaryComponent,
    SessionDetailsFormComponent
  ]
})
export class SessionDetailsContainer {
  readonly store = inject(CreateWeekCommencingStore);

  readonly errors = signal<ValidationError[]>([]);

  handleSubmitForm(sessionDetails: WeekCommencingSessionDetails): void {
    this.store.setSessionDetails(sessionDetails);
    this.store.navigateTo([
      `/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`,
      CreateWeekCommencingRoutes.SUMMARY
    ]);
  }

  handleBackLink(): void {
    this.store.navigateTo([`/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`]);
  }
}
