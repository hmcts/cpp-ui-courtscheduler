import { Component, computed, inject, OnDestroy } from '@angular/core';
import {
  PdkBackLink,
  PdkButton,
  PdkErrorSummaryComponent,
  PdkGrid,
  PdkMarginDirective,
  PdkTypographyDirective,
  ValidationError
} from '@cpp/pdk';
import { CourtSchedulerRoutes } from '../../../../app-routes';
import { WeekCommencingSummaryComponent } from '../../components/week-commencing-summary/week-commencing-summary.component';
import { CreateWeekCommencingRoutes } from '../../create-week-commencing.routes';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';

@Component({
  selector: 'summary-container',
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
        <h1 pdk-typography="heading-xlarge" data-test-id="summary-heading">
          Week commencing sessions summary for {{ store.businessTypeLabel() }}
        </h1>
      </pdk-grid>
      <pdk-grid two-thirds>
        <week-commencing-summary
          [courtCentre]="store.courtCentre()"
          [businessTypeLabel]="store.businessTypeLabel()"
          [sessionDetails]="store.sessionDetails()"
          (changeCourtAndBusinessType)="handleChangeCourtAndBusinessType()"
          (changeSessionDetails)="handleChangeSessionDetails()"
        />
        <button
          id="confirm-create-sessions-button"
          type="button"
          pdk-button
          [disabled]="store.isCreatingSessions()"
          (click)="handleConfirm()"
          data-test-id="confirm-create-sessions-button"
        >
          Confirm and create sessions
        </button>
      </pdk-grid>
    </pdk-grid>
  `,
  imports: [
    PdkBackLink,
    PdkButton,
    PdkErrorSummaryComponent,
    PdkGrid,
    PdkMarginDirective,
    PdkTypographyDirective,
    WeekCommencingSummaryComponent
  ]
})
export class SummaryContainer implements OnDestroy {
  readonly store = inject(CreateWeekCommencingStore);

  readonly errors = computed<ValidationError[]>(() => {
    const message = this.store.submissionError();
    return message ? [{ id: 'confirm-create-sessions-button', message }] : [];
  });

  ngOnDestroy(): void {
    this.store.clearSubmissionError();
  }

  handleConfirm(): void {
    this.store.createSessions({
      onCreateSuccess: () =>
        this.store.navigateTo([
          `/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`,
          CreateWeekCommencingRoutes.CONFIRMATION
        ])
    });
  }

  handleChangeCourtAndBusinessType(): void {
    this.store.navigateTo([`/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`]);
  }

  handleChangeSessionDetails(): void {
    this.store.navigateTo([
      `/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`,
      CreateWeekCommencingRoutes.SESSION_DETAILS
    ]);
  }

  handleBackLink(): void {
    this.handleChangeSessionDetails();
  }
}
