import { Directive, effect, forwardRef, input } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';
import { inValidFormat } from '../utils/date-utils';

/**
 * Validates that a 'yyyy-MM-dd' date falls on the given day of the week (0 = Sunday ... 6 = Saturday).
 * pdk-date-input's isDateDisabled only disables days in its picker, typed dates are checked here.
 */
@Directive({
  selector: '[dayOfWeek]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => DayOfWeekValidator),
      multi: true
    }
  ]
})
export class DayOfWeekValidator implements Validator {
  readonly dayOfWeek = input.required<number>();
  #onValidatorChange: () => void = () => {};

  constructor() {
    effect(() => {
      this.dayOfWeek();
      this.#onValidatorChange();
    });
  }

  validate(control: AbstractControl<string | null>): ValidationErrors | null {
    const value = control.value;
    if (!value || !inValidFormat(value)) {
      return null;
    }

    // Parse as a local date to avoid timezone shifts
    const day = new Date(`${value}T00:00:00`).getDay();
    return day === this.dayOfWeek()
      ? null
      : { dayOfWeek: { required: this.dayOfWeek(), actual: day } };
  }

  registerOnValidatorChange(fn: () => void): void {
    this.#onValidatorChange = fn;
  }
}
