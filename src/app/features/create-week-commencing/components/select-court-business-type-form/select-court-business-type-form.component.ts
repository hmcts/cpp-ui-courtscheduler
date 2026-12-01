import { ChangeDetectionStrategy, Component, input, output, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import {
  PdkButton,
  PdkForm,
  PdkLinkDirective,
  PdkMarginDirective,
  ValidationError
} from '@cpp/pdk';
import {
  OrganisationUnitAutosuggestComponent,
  RotaBusinessTypeSelectComponent
} from '@cpp/reference-data';
import { JurisdictionType } from '../../../../shared/model/jurisdiction';
import { getJurisdictionCode } from '../../../../shared/utils/jurisdiction.utils';
import {
  CourtAndBusinessTypeFormValues,
  CourtAndBusinessTypeInitialValues,
  isWeekCommencingBusinessType
} from '../../model/create-week-commencing.model';

@Component({
  selector: 'select-court-business-type-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      #form="ngForm"
      data-test-id="select-court-business-type-form"
      pdk-form
      novalidate
      (errors)="errors.emit($event)"
      (validSubmit)="submitForm.emit(form.value)"
    >
      <pdk-form-field
        label="Court"
        labelType="small"
        [errorMessages]="[{ rule: 'required', message: 'Select a court from the list' }]"
      >
        <cpp-organisation-unit-autosuggest
          id="courtCentre"
          name="courtCentre"
          [ngModel]="initialValues()?.courtCentre"
          [jurisdictionCode]="crownJurisdictionCode"
          required
          data-test-id="court-centre-input"
        />
      </pdk-form-field>

      <pdk-form-field
        label="Select business type"
        labelType="small"
        [errorMessages]="[{ rule: 'required', message: 'Select a business type from the list' }]"
      >
        <cpp-rota-business-type-select
          id="rotaBusinessTypeCode"
          name="rotaBusinessTypeCode"
          [ngModel]="initialValues()?.rotaBusinessTypeCode"
          [jurisdiction]="crownJurisdiction"
          [filterBy]="isWeekCommencingBusinessType"
          justified
          required
          data-test-id="business-type-select"
        />
      </pdk-form-field>

      <div class="actions">
        <pdk-form-group>
          <button type="submit" pdk-button pdk-margin-bottom="0" data-test-id="continue-button">
            Continue
          </button>
        </pdk-form-group>
        <div pdk-margin-left="4">
          <a href="javascript:void(0)" pdk-link data-test-id="clear-link" (click)="clearForm()"
            >Clear</a
          >
        </div>
      </div>
    </form>
  `,
  styles: [
    `
      .actions {
        display: flex;
        align-items: center;
      }
    `
  ],
  imports: [
    FormsModule,
    PdkButton,
    PdkForm,
    PdkLinkDirective,
    PdkMarginDirective,
    OrganisationUnitAutosuggestComponent,
    RotaBusinessTypeSelectComponent
  ]
})
export class SelectCourtBusinessTypeFormComponent {
  readonly crownJurisdiction = JurisdictionType.CROWN;
  readonly crownJurisdictionCode = getJurisdictionCode(JurisdictionType.CROWN);
  readonly isWeekCommencingBusinessType = isWeekCommencingBusinessType;

  readonly initialValues = input<CourtAndBusinessTypeInitialValues | null>(null);
  readonly submitForm = output<CourtAndBusinessTypeFormValues>();
  readonly cleared = output<void>();
  readonly errors = output<ValidationError[] | null>();

  readonly form = viewChild<NgForm>('form');

  clearForm(): void {
    this.form()?.resetForm();
    this.errors.emit([]);
    this.cleared.emit();
  }
}
