import { Component, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { Store } from '@ngrx/store';
import {
  PdkBackLink,
  PdkErrorSummaryComponent,
  PdkGrid,
  PdkMarginDirective,
  PdkTypographyDirective,
  ValidationError
} from '@cpp/pdk';
import { getRotaBusinessTypesByJurisdiction } from '@cpp/reference-data';
import { CourtSchedulerRoutes } from '../../../../app-routes';
import { JurisdictionType } from '../../../../shared/model/jurisdiction';
import { SelectCourtBusinessTypeFormComponent } from '../../components/select-court-business-type-form/select-court-business-type-form.component';
import { CreateWeekCommencingRoutes } from '../../create-week-commencing.routes';
import {
  CourtAndBusinessTypeFormValues,
  CourtAndBusinessTypeInitialValues
} from '../../model/create-week-commencing.model';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';

@Component({
  selector: 'select-court-business-type-container',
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
        <h1 pdk-typography="heading-xlarge">Create week commencing sessions</h1>
      </pdk-grid>
      <pdk-grid one-half>
        <select-court-business-type-form
          [initialValues]="initialValues()"
          (errors)="errors.set($event ?? [])"
          (submitForm)="handleSubmitForm($event)"
          (cleared)="store.resetState()"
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
    SelectCourtBusinessTypeFormComponent
  ]
})
export class SelectCourtBusinessTypeContainer {
  readonly store = inject(CreateWeekCommencingStore);
  private readonly globalStore = inject(Store);
  private readonly location = inject(Location);

  readonly errors = signal<ValidationError[]>([]);

  private readonly crownBusinessTypes = this.globalStore.selectSignal(
    getRotaBusinessTypesByJurisdiction(JurisdictionType.CROWN)
  );

  readonly initialValues = computed<CourtAndBusinessTypeInitialValues>(() => ({
    courtCentre: this.store.courtCentre(),
    rotaBusinessTypeCode: this.store.businessType()?.typeCode ?? null
  }));

  handleSubmitForm({ courtCentre, rotaBusinessTypeCode }: CourtAndBusinessTypeFormValues): void {
    const businessType =
      this.crownBusinessTypes()?.find(({ typeCode }) => typeCode === rotaBusinessTypeCode) ?? null;

    this.store.selectCourtAndBusinessType(courtCentre, businessType);
    this.store.navigateTo([
      `/${CourtSchedulerRoutes.CREATE_WEEK_COMMENCING}`,
      CreateWeekCommencingRoutes.SESSION_DETAILS
    ]);
  }

  handleBackLink(): void {
    this.location.back();
  }
}
