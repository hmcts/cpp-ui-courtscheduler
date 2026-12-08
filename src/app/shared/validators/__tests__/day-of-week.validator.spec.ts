import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DayOfWeekValidator } from '../day-of-week.validator';

@Component({
  selector: 'app-test-host',
  template: `<input [formControl]="control" [dayOfWeek]="dayOfWeek" />`,
  imports: [ReactiveFormsModule, DayOfWeekValidator]
})
class TestHostComponent {
  control = new FormControl<string | null>(null);
  dayOfWeek = 1;
}

describe('DayOfWeekValidator', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let testHost: TestHostComponent;
  let validator: DayOfWeekValidator;

  beforeEach(() => {
    TestBed.configureTestingModule({
      teardown: { destroyAfterEach: false }
    });

    fixture = TestBed.createComponent(TestHostComponent);
    testHost = fixture.componentInstance;
    validator = fixture.debugElement.query(By.css('input')).injector.get(DayOfWeekValidator);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect.assertions(1);
    expect(validator).toBeTruthy();
  });

  it('should return null when the value is empty', () => {
    expect.assertions(1);
    testHost.control.setValue(null);
    expect(testHost.control.errors).toBeNull();
  });

  it('should return null when the value is not a complete date', () => {
    expect.assertions(1);
    testHost.control.setValue('2026-1');
    expect(testHost.control.errors).toBeNull();
  });

  it('should return null when the date is on the expected day', () => {
    expect.assertions(1);
    testHost.control.setValue('2026-12-07'); // Monday
    expect(testHost.control.errors).toBeNull();
  });

  it('should return a dayOfWeek error when the date is on another day', () => {
    expect.assertions(1);
    testHost.control.setValue('2026-12-08'); // Tuesday
    expect(testHost.control.errors).toEqual({ dayOfWeek: { required: 1, actual: 2 } });
  });

  it('should revalidate when the expected day changes', () => {
    expect.assertions(1);
    testHost.control.setValue('2026-12-13'); // Sunday
    testHost.dayOfWeek = 0;
    fixture.detectChanges();
    expect(testHost.control.errors).toBeNull();
  });
});
