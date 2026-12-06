import { DatePipe, NgPlural, NgPluralCase } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  PdkLinkDirective,
  PdkMarginDirective,
  PdkSummaryList,
  PdkTypographyDirective
} from '@cpp/pdk';
import { OrganisationUnit } from '@cpp/reference-data';
import { WeekCommencingSessionDetails } from '../../model/create-week-commencing.model';

@Component({
  selector: 'week-commencing-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div pdk-margin-bottom="8" data-test-id="court-and-business-type-summary">
      <h2 pdk-typography="heading-medium" pdk-margin-bottom="0">Court and business type details</h2>
      <div pdk-margin-bottom="4">
        <a
          href="javascript:void(0);"
          pdk-link
          unvisited
          (click)="changeCourtAndBusinessType.emit()"
          data-test-id="change-court-and-business-type-link"
          >Change</a
        >
      </div>
      <dl pdk-summary-list>
        <div pdk-summary-list-item>
          <dt pdk-summary-list-key>Court</dt>
          <dd pdk-summary-list-value data-test-id="court">{{ courtCentre()?.oucodeL3Name }}</dd>
        </div>
        <div pdk-summary-list-item>
          <dt pdk-summary-list-key>Business type</dt>
          <dd pdk-summary-list-value data-test-id="business-type">{{ businessTypeLabel() }}</dd>
        </div>
      </dl>
    </div>

    @if (sessionDetails(); as details) {
      <div pdk-margin-bottom="8" data-test-id="session-details-summary">
        <h2 pdk-typography="heading-medium" pdk-margin-bottom="0">Session details</h2>
        <div pdk-margin-bottom="4">
          <a
            href="javascript:void(0);"
            pdk-link
            unvisited
            (click)="changeSessionDetails.emit()"
            data-test-id="change-session-details-link"
            >Change</a
          >
        </div>
        <dl pdk-summary-list>
          <div pdk-summary-list-item>
            <dt pdk-summary-list-key>Start date</dt>
            <dd pdk-summary-list-value data-test-id="start-date">
              {{ details.startDate | date: 'd MMMM yyyy' }}
            </dd>
          </div>
          <div pdk-summary-list-item>
            <dt pdk-summary-list-key>End date</dt>
            <dd pdk-summary-list-value data-test-id="end-date">
              {{ details.endDate | date: 'd MMMM yyyy' }}
            </dd>
          </div>
          <div pdk-summary-list-item>
            <dt pdk-summary-list-key>Capacity per week</dt>
            <dd pdk-summary-list-value data-test-id="capacity-days">
              {{ details.capacityDays }}
              <ng-container [ngPlural]="details.capacityDays">
                <ng-template ngPluralCase="=1">day</ng-template>
                <ng-template ngPluralCase="other">days</ng-template>
              </ng-container>
            </dd>
          </div>
          <div pdk-summary-list-item>
            <dt pdk-summary-list-key>Overbooking allowed for these sessions</dt>
            <dd pdk-summary-list-value data-test-id="overbooking">
              {{ details.isOverbookingAllowed ? 'Yes' : 'No' }}
            </dd>
          </div>
        </dl>
      </div>
    }
  `,
  imports: [
    DatePipe,
    NgPlural,
    NgPluralCase,
    PdkLinkDirective,
    PdkMarginDirective,
    PdkSummaryList,
    PdkTypographyDirective
  ]
})
export class WeekCommencingSummaryComponent {
  readonly courtCentre = input<OrganisationUnit | null>(null);
  readonly businessTypeLabel = input<string | null>(null);
  readonly sessionDetails = input<WeekCommencingSessionDetails | null>(null);

  readonly changeCourtAndBusinessType = output<void>();
  readonly changeSessionDetails = output<void>();
}
