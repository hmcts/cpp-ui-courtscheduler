import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  output,
  viewChild
} from '@angular/core';
import {
  ErrorMessageConfig,
  PdkButton,
  PdkDateInput,
  PdkForm,
  PdkGrid,
  PdkInsetTextComponent,
  PdkLinkDirective,
  PdkMarginDirective,
  PdkPaddingDirective,
  PdkSelectComponent,
  PdkTypographyDirective,
  SelectOption,
  ValidationError
} from '@cpp/pdk';
import {
  OrganisationUnit,
  OrganisationUnitAutosuggestComponent,
  RotaBusinessTypeSelectComponent
} from '@cpp/reference-data';
import * as dateUtils from '../../../../shared/utils/date-utils';
import { DayOfWeekValidator } from '../../../../shared/validators/day-of-week.validator';

import {
  DAYS_TO_NEXT_SUNDAY,
  getJurisdictionCode,
  SelectJurisdictionComponent
} from '../../../../shared';

import { SearchFormValues } from '../../model/view-schedule.model';
import { FormsModule, NgForm } from '@angular/forms';
import { JurisdictionType } from '../../../../shared/model/jurisdiction';
import { NgTemplateOutlet } from '@angular/common';

const MONDAY = 1;
const SUNDAY = 0;

@Component({
  selector: 'search-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-form.component.html',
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
    PdkDateInput,
    PdkForm,
    PdkGrid,
    PdkInsetTextComponent,
    PdkLinkDirective,
    PdkMarginDirective,
    PdkPaddingDirective,
    PdkSelectComponent,
    PdkTypographyDirective,
    OrganisationUnitAutosuggestComponent,
    SelectJurisdictionComponent,
    NgTemplateOutlet,
    RotaBusinessTypeSelectComponent,
    DayOfWeekValidator
  ]
})
export class SearchFormComponent {
  readonly initialValues = input<SearchFormValues>();
  readonly jurisdiction = model<JurisdictionType | null>();
  readonly jurisdictionChange = output<JurisdictionType | null>();
  readonly JurisdictionType = JurisdictionType;

  readonly jurisdictionCode = computed(() => {
    const type = this.jurisdiction();
    return type ? getJurisdictionCode(type) : null;
  });
  readonly form = viewChild<NgForm>('form');
  readonly submitForm = output<SearchFormValues>();
  readonly errors = output<ValidationError[] | null>();

  courtroomOptions: SelectOption<string>[] = [];

  defaultValues: SearchFormValues = {
    courtCentre: null,
    businessType: null,
    courtroomId: null,
    startDate: null,
    minEndDate: null,
    endDate: null
  };

  formValues: SearchFormValues = { ...this.defaultValues };

  startDateLabel: string = '';
  endDateLabel: string = '';

  readonly monday = MONDAY;
  readonly sunday = SUNDAY;

  readonly startDateErrorMessages: ErrorMessageConfig[] = [
    { rule: 'required', message: 'Enter a start date' },
    { rule: 'dayOfWeek', message: 'Start date must be a Monday' }
  ];

  readonly endDateErrorMessages: ErrorMessageConfig[] = [
    { rule: 'required', message: 'Enter an end date' },
    { rule: 'minDate', message: 'End date must be on or after the Sunday of the start date week' },
    { rule: 'dayOfWeek', message: 'End date must be a Sunday' }
  ];

  get minEndDate(): string | null {
    return this.formValues.minEndDate ? dateUtils.formatDate(this.formValues.minEndDate) : null;
  }

  constructor() {
    effect(() => {
      const initialValues = this.initialValues();

      this.jurisdiction();

      if (initialValues) {
        this.formValues = { ...initialValues };
        if (this.formValues.courtCentre) {
          const courtroomId = this.formValues.courtroomId;
          this.handleCourtCentreChange(this.formValues.courtCentre);
          this.formValues.courtroomId = courtroomId;
        }
        if (this.formValues.startDate) {
          if (this.formValues.endDate) {
            this.updateDateLabels(this.formValues.startDate, this.formValues.endDate);
          } else {
            this.handleStartDateChange(this.formValues.startDate);
          }
        }
      } else {
        this.resetForm();
      }
    });
  }

  private resetForm(): void {
    this.formValues = { ...this.defaultValues };
    this.courtroomOptions = [];
    this.startDateLabel = '';
    this.endDateLabel = '';
    this.form()?.resetForm(this.defaultValues);
    this.errors.emit([]);
  }

  handleCourtCentreChange(courtCentre: OrganisationUnit): void {
    this.formValues.courtCentre = courtCentre;
    this.formValues.courtroomId = null;
    this.courtroomOptions =
      courtCentre?.courtrooms?.map((courtroom) => ({
        value: courtroom.id,
        label: courtroom.courtroomName
      })) || [];
  }

  isDateNotMonday = (date: Date): boolean => {
    return dateUtils.isDateNotMonday(date);
  };

  isDateDisabled = (date: Date): boolean => {
    if (!this.formValues.startDate) {
      return true;
    }

    const normalizedDate = dateUtils.normalizeDate(date);
    const startDateParsed = dateUtils.parseDateToString(this.formValues.startDate);
    const sundays = dateUtils.getSundaysAfterStartDate(startDateParsed, 1);

    return !sundays.some(
      (sunday) => normalizedDate.getTime() === dateUtils.normalizeDate(sunday).getTime()
    );
  };

  private updateDateLabels(startDate: string, endDate: string): void {
    this.startDateLabel = dateUtils.getInsetLabel(new Date(startDate));
    this.endDateLabel = dateUtils.getInsetLabel(new Date(endDate));
  }

  handleStartDateChange = (startDate: string | null): void => {
    if (!dateUtils.inValidFormat(startDate)) {
      this.formValues.startDate = startDate || null;
      this.startDateLabel = '';
      return;
    }

    const startDateParsed = new Date(startDate);
    this.formValues.startDate = startDate;
    this.startDateLabel = dateUtils.getInsetLabel(startDateParsed);

    // A typed date that is not a Monday shows the dayOfWeek error and leaves the end date as it is
    if (!dateUtils.isDateNotMonday(dateUtils.normalizeDate(startDateParsed))) {
      const endDate = dateUtils.addDaysToDate(startDateParsed, DAYS_TO_NEXT_SUNDAY);
      this.formValues.endDate = dateUtils.parseDateToString(endDate);
      this.formValues.minEndDate = endDate;
      this.endDateLabel = dateUtils.getInsetLabel(endDate);
    }
  };

  handleEndDateChange = (endDate: string | null): void => {
    this.formValues.endDate = endDate || null;
    this.endDateLabel = dateUtils.inValidFormat(endDate)
      ? dateUtils.getInsetLabel(new Date(endDate))
      : '';
  };

  handleSubmitForm(values: SearchFormValues): void {
    this.submitForm.emit(values);
  }

  clearForm(): void {
    this.resetForm();
    this.jurisdiction.set(null);
  }
}
