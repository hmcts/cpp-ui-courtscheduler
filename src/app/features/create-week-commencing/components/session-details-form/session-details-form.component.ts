import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ErrorMessageConfig,
  PdkButton,
  PdkCheckBox,
  PdkDateInput,
  PdkForm,
  PdkGrid,
  PdkInput,
  PdkInsetTextComponent,
  PdkMarginDirective,
  PdkTextInput,
  PdkTypographyDirective,
  ValidationError
} from '@cpp/pdk';
import { DayOfWeekValidator } from '../../../../shared/validators/day-of-week.validator';
import {
  addDaysToDate,
  DAYS_TO_NEXT_SUNDAY,
  formatDate,
  getInsetLabel,
  getNextMonday,
  inValidFormat
} from '../../../../shared/utils/date-utils';
import {
  MAX_CAPACITY_DAYS,
  MAX_DURATION_IN_YEARS,
  MIN_CAPACITY_DAYS,
  WeekCommencingSessionDetails
} from '../../model/create-week-commencing.model';

const MONDAY = 1;
const SUNDAY = 0;

@Component({
  selector: 'session-details-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      #form="ngForm"
      data-test-id="session-details-form"
      pdk-form
      novalidate
      (errors)="errors.emit($event)"
      (validSubmit)="handleSubmitForm(form.value)"
    >
      <h2 pdk-typography="heading-medium">Session details</h2>

      <pdk-grid container>
        <pdk-grid one-half>
          <pdk-form-field
            label="Start date"
            labelType="small"
            hintText="Start date must be a future Monday"
            [errorMessages]="startDateErrorMessages"
          >
            <pdk-date-input
              id="startDate"
              name="startDate"
              picker
              required
              [minDate]="minStartDate"
              [isDateDisabled]="isNotMonday"
              [dayOfWeek]="monday"
              [ngModel]="startDate()"
              (ngModelChange)="handleStartDateChange($event)"
              data-test-id="start-date"
            />
            @if (startDateLabel(); as label) {
              <pdk-inset-text pdk-margin-bottom="0">{{ label }}</pdk-inset-text>
            }
          </pdk-form-field>
        </pdk-grid>
        <pdk-grid one-half>
          <pdk-form-field
            label="End date"
            labelType="small"
            hintText="End date must be a Sunday"
            [errorMessages]="endDateErrorMessages"
          >
            <pdk-date-input
              id="endDate"
              name="endDate"
              picker
              required
              [minDate]="minEndDate()"
              [maxDate]="maxEndDate()"
              [isDateDisabled]="isNotSunday"
              [dayOfWeek]="sunday"
              [ngModel]="endDate()"
              (ngModelChange)="endDate.set($event)"
              data-test-id="end-date"
            />
            @if (endDateLabel(); as label) {
              <pdk-inset-text pdk-margin-bottom="0">{{ label }}</pdk-inset-text>
            }
          </pdk-form-field>
        </pdk-grid>
      </pdk-grid>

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
          [ngModel]="initialValues()?.capacityDays"
          data-test-id="capacity-days"
        />
      </pdk-form-field>

      <pdk-checkbox
        name="isOverbookingAllowed"
        checkboxType="small"
        [ngModel]="initialValues()?.isOverbookingAllowed ?? false"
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
    PdkDateInput,
    PdkForm,
    PdkGrid,
    PdkInput,
    PdkInsetTextComponent,
    PdkMarginDirective,
    PdkTextInput,
    PdkTypographyDirective,
    DayOfWeekValidator
  ]
})
export class SessionDetailsFormComponent {
  readonly initialValues = input<WeekCommencingSessionDetails | null>(null);

  readonly submitForm = output<WeekCommencingSessionDetails>();
  readonly errors = output<ValidationError[] | null>();

  readonly monday = MONDAY;
  readonly sunday = SUNDAY;
  readonly minCapacityDays = MIN_CAPACITY_DAYS;
  readonly maxCapacityDays = MAX_CAPACITY_DAYS;

  // Only Mondays can be picked as a start date and Sundays as an end date in the date picker,
  // typed dates are validated by the dayOfWeek validator
  readonly isNotMonday = (date: Date): boolean => date.getDay() !== MONDAY;
  readonly isNotSunday = (date: Date): boolean => date.getDay() !== SUNDAY;

  // Today's Monday is not allowed, sessions start from next Monday
  readonly minStartDate = formatDate(getNextMonday());

  readonly startDate = linkedSignal(() => this.initialValues()?.startDate ?? null);
  readonly endDate = linkedSignal(() => this.initialValues()?.endDate ?? null);

  private readonly validStartDate = computed(() => {
    const startDate = this.startDate();
    return inValidFormat(startDate) ? new Date(`${startDate}T00:00:00`) : null;
  });

  // Earliest end date is the Sunday of the start date week
  readonly minEndDate = computed(() =>
    formatDate(
      addDaysToDate(
        this.validStartDate() ?? new Date(`${this.minStartDate}T00:00:00`),
        DAYS_TO_NEXT_SUNDAY
      )
    )
  );

  readonly maxEndDate = computed(() => {
    const startDate = this.validStartDate();
    if (!startDate) {
      return null;
    }
    const maxDate = new Date(startDate);
    maxDate.setFullYear(maxDate.getFullYear() + MAX_DURATION_IN_YEARS);
    return formatDate(maxDate);
  });

  readonly startDateLabel = computed(() => this.getDayLabel(this.startDate()));
  readonly endDateLabel = computed(() => this.getDayLabel(this.endDate()));

  readonly startDateErrorMessages: ErrorMessageConfig[] = [
    { rule: 'required', message: 'Enter a start date' },
    { rule: 'minDate', message: 'Start date must be a future Monday' },
    { rule: 'dayOfWeek', message: 'Start date must be a Monday' }
  ];

  readonly endDateErrorMessages: ErrorMessageConfig[] = [
    { rule: 'required', message: 'Enter an end date' },
    { rule: 'minDate', message: 'End date must be on or after the Sunday of the start date week' },
    {
      rule: 'maxDate',
      message: `End date must be within ${MAX_DURATION_IN_YEARS} years of start date`
    },
    { rule: 'dayOfWeek', message: 'End date must be a Sunday' }
  ];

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

  handleStartDateChange(startDate: string | null): void {
    this.startDate.set(startDate ?? null);

    // Clear the end date when it is no longer within the allowed range of the new start date
    const endDate = this.endDate();
    const minEndDate = this.minEndDate();
    const maxEndDate = this.maxEndDate();
    if (endDate && ((minEndDate && endDate < minEndDate) || (maxEndDate && endDate > maxEndDate))) {
      this.endDate.set(null);
    }
  }

  handleSubmitForm(formValues: WeekCommencingSessionDetails): void {
    this.submitForm.emit({
      startDate: formValues.startDate,
      endDate: formValues.endDate,
      capacityDays: Number(formValues.capacityDays),
      isOverbookingAllowed: !!formValues.isOverbookingAllowed
    });
  }

  private getDayLabel(date: string | null): string | null {
    return inValidFormat(date) ? getInsetLabel(new Date(`${date}T00:00:00`)) : null;
  }
}
