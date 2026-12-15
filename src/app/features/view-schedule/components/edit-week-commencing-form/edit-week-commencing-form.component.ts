import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ErrorMessageConfig,
  PdkButton,
  PdkCheckBox,
  PdkForm,
  PdkGrid,
  PdkInput,
  PdkMarginDirective,
  PdkPaddingDirective,
  PdkTextInput,
  PdkTypographyDirective,
  ValidationError
} from '@cpp/pdk';
import { RotaBusinessTypeSelectComponent } from '@cpp/reference-data';
import { JurisdictionType } from '../../../../shared/model/jurisdiction';
import { hasHearingsBooked } from '../../../../shared/utils/session-criteria.utils';
import {
  isWeekCommencingBusinessType,
  MAX_CAPACITY_DAYS,
  MIN_CAPACITY_DAYS,
  MINUTES_PER_DAY
} from '../../../create-week-commencing/model/create-week-commencing.model';
import {
  CourtScheduleSession,
  EditWeekCommencingFormValues
} from '../../model/view-schedule.model';

@Component({
  selector: 'edit-week-commencing-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let session = sessionToEdit();
    <form
      #form="ngForm"
      data-test-id="edit-week-commencing-form"
      pdk-form
      novalidate
      (errors)="errors.emit($event)"
      (validSubmit)="handleSubmitForm(form.value)"
    >
      <h2 pdk-typography="heading-medium">Business type details</h2>

      <pdk-grid container>
        <pdk-grid full pdk-padding-left="0">
          <pdk-grid one-half>
            <pdk-form-field
              label="Select business type"
              labelType="small"
              [errorMessages]="[
                { rule: 'required', message: 'Select a business type from the list' }
              ]"
            >
              @if (hearingsBooked()) {
                <span data-test-id="business-type-read-only">
                  {{ session.businessDescription }}
                </span>
              } @else {
                <cpp-rota-business-type-select
                  id="businessType"
                  name="businessType"
                  [ngModel]="session.businessType"
                  [jurisdiction]="crownJurisdiction"
                  [filterBy]="isWeekCommencingBusinessType"
                  justified
                  required
                  data-test-id="business-type-select"
                />
              }
            </pdk-form-field>
          </pdk-grid>
          <pdk-grid one-half></pdk-grid>
        </pdk-grid>
      </pdk-grid>

      <h2 pdk-typography="heading-medium">Session details</h2>

      <pdk-form-field
        label="Capacity per week"
        labelType="small"
        hintText="Enter the number of days"
        [errorMessages]="capacityErrorMessages"
      >
        <input
          pdk-text-input
          id="capacityDays"
          name="capacityDays"
          type="number"
          pattern="[0-9]*"
          required
          [min]="minCapacityDays"
          [max]="maxCapacityDays"
          [pdk-input]="3"
          [ngModel]="capacityDays()"
          data-test-id="capacity-days"
        />
      </pdk-form-field>

      <pdk-checkbox
        name="isOverbookingAllowed"
        checkboxType="small"
        [ngModel]="session.isOverbookingAllowed ?? false"
        data-test-id="overbooking-checkbox"
      >
        Overbooking allowed for these sessions
      </pdk-checkbox>

      <button type="submit" pdk-button pdk-margin-top="6" data-test-id="continue-button">
        Continue
      </button>
    </form>
  `,
  imports: [
    FormsModule,
    PdkButton,
    PdkCheckBox,
    PdkForm,
    PdkGrid,
    PdkInput,
    PdkMarginDirective,
    PdkPaddingDirective,
    PdkTextInput,
    PdkTypographyDirective,
    RotaBusinessTypeSelectComponent
  ]
})
export class EditWeekCommencingFormComponent {
  readonly sessionToEdit = input.required<CourtScheduleSession>();

  readonly submitForm = output<EditWeekCommencingFormValues>();
  readonly errors = output<ValidationError[] | null>();

  readonly crownJurisdiction = JurisdictionType.CROWN;
  readonly isWeekCommencingBusinessType = isWeekCommencingBusinessType;
  readonly minCapacityDays = MIN_CAPACITY_DAYS;
  readonly maxCapacityDays = MAX_CAPACITY_DAYS;

  // The business type cannot be changed once hearings are booked on the session
  readonly hearingsBooked = computed(() => hasHearingsBooked(this.sessionToEdit()));

  // Capacity is stored in minutes, a court day being 6 hours
  readonly capacityDays = computed(() => this.sessionToEdit().maxDuration / MINUTES_PER_DAY);

  readonly capacityErrorMessages: ErrorMessageConfig[] = [
    { rule: 'required', message: 'Enter a capacity per week' },
    {
      rule: 'min',
      message: `Enter a capacity between ${MIN_CAPACITY_DAYS} and ${MAX_CAPACITY_DAYS} days`
    },
    {
      rule: 'max',
      message: `Enter a capacity between ${MIN_CAPACITY_DAYS} and ${MAX_CAPACITY_DAYS} days`
    },
    { rule: 'pattern', message: 'Capacity must be a whole number' }
  ];

  handleSubmitForm(formValues: Partial<EditWeekCommencingFormValues>): void {
    this.submitForm.emit({
      businessType: formValues.businessType ?? this.sessionToEdit().businessType,
      capacityDays: Number(formValues.capacityDays),
      isOverbookingAllowed: !!formValues.isOverbookingAllowed
    });
  }
}
