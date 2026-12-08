import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { mockWeekCommencingSessionDetails } from '../../../../shared/mocks/mocks';
import { SessionDetailsFormComponent } from '../session-details-form/session-details-form.component';

describe('SessionDetailsFormComponent', () => {
  let component: SessionDetailsFormComponent;
  let fixture: ComponentFixture<SessionDetailsFormComponent>;

  const submitForm = () => {
    fixture.debugElement.query(By.css('form')).triggerEventHandler('submit', {});
    fixture.detectChanges();
  };

  const setInitialValues = async (values = mockWeekCommencingSessionDetails) => {
    fixture.componentRef.setInput('initialValues', values);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    // Tuesday 1 December 2026, so next Monday is 7 December 2026
    jest.useFakeTimers({ now: new Date(2026, 11, 1), advanceTimers: true });

    await TestBed.configureTestingModule({
      imports: [SessionDetailsFormComponent],
      teardown: { destroyAfterEach: false }
    }).compileComponents();

    fixture = TestBed.createComponent(SessionDetailsFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  it('should create', () => {
    expect.assertions(1);
    expect(component).toBeTruthy();
  });

  it('should render correctly', () => {
    expect.assertions(1);
    expect(fixture).toMatchSnapshot();
  });

  it('should have overbooking unchecked by default', () => {
    expect.assertions(1);
    const checkbox: HTMLInputElement = fixture.nativeElement.querySelector(
      '[data-test-id="overbooking-checkbox"] input[type="checkbox"]'
    );
    expect(checkbox.checked).toBe(false);
  });

  describe('minStartDate', () => {
    it('should be the next Monday', () => {
      expect.assertions(1);
      expect(component.minStartDate).toBe('2026-12-07');
    });
  });

  describe('minEndDate computed', () => {
    it('should be the Sunday of the earliest start date week when no start date is set', () => {
      expect.assertions(1);
      expect(component.minEndDate()).toBe('2026-12-13');
    });

    it('should be the Sunday of the start date week', () => {
      expect.assertions(1);
      component.startDate.set('2027-01-04');
      expect(component.minEndDate()).toBe('2027-01-10');
    });
  });

  describe('maxEndDate computed', () => {
    it('should be null when no start date is set', () => {
      expect.assertions(1);
      expect(component.maxEndDate()).toBeNull();
    });

    it('should be 3 years after the start date', () => {
      expect.assertions(1);
      component.startDate.set('2026-12-07');
      expect(component.maxEndDate()).toBe('2029-12-07');
    });
  });

  describe('handleStartDateChange', () => {
    it('should set the start date and keep an end date within range', () => {
      expect.assertions(2);
      component.endDate.set('2027-01-10');

      component.handleStartDateChange('2027-01-04');

      expect(component.startDate()).toBe('2027-01-04');
      expect(component.endDate()).toBe('2027-01-10');
    });

    it('should clear the end date when it is before the start date week', () => {
      expect.assertions(1);
      component.endDate.set('2026-12-13');

      component.handleStartDateChange('2027-01-04');

      expect(component.endDate()).toBeNull();
    });

    it('should clear the end date when it is more than 3 years after the start date', () => {
      expect.assertions(1);
      component.endDate.set('2029-12-09');

      component.handleStartDateChange('2026-12-07');

      expect(component.endDate()).toBeNull();
    });

    it('should clear the start date when the selection is cleared', () => {
      expect.assertions(1);
      component.startDate.set('2026-12-07');

      component.handleStartDateChange(null);

      expect(component.startDate()).toBeNull();
    });
  });

  describe('isNotMonday', () => {
    it.each([
      ['2026-12-07', false],
      ['2026-12-08', true],
      ['2026-12-13', true]
    ])('should return disabled for %s as %s', (date, expected) => {
      expect.assertions(1);
      expect(component.isNotMonday(new Date(`${date}T00:00:00`))).toBe(expected);
    });
  });

  describe('isNotSunday', () => {
    it.each([
      ['2026-12-13', false],
      ['2026-12-07', true],
      ['2026-12-12', true]
    ])('should return disabled for %s as %s', (date, expected) => {
      expect.assertions(1);
      expect(component.isNotSunday(new Date(`${date}T00:00:00`))).toBe(expected);
    });
  });

  describe('date pickers', () => {
    const getEnabledDays = (fieldTestId: string): number[] => {
      fixture.debugElement
        .query(By.css(`[data-test-id="${fieldTestId}"] .pdk-date-picker__toggle`))
        .nativeElement.click();
      fixture.detectChanges();

      return fixture.debugElement
        .queryAll(By.css(`[data-test-id="${fieldTestId}"] pdk-date-picker-day`))
        .filter((day) => !day.componentInstance.disabled)
        .map((day) => day.componentInstance.date.getDate());
    };

    it('should only enable future Mondays in the start date picker', () => {
      expect.assertions(1);
      expect(getEnabledDays('start-date')).toEqual([7, 14, 21, 28]);
    });

    it('should only enable Sundays from the start date week in the end date picker', async () => {
      expect.assertions(1);
      await setInitialValues({ ...mockWeekCommencingSessionDetails, endDate: '' });
      expect(getEnabledDays('end-date')).toEqual([13, 20, 27]);
    });
  });

  describe('day labels', () => {
    it('should show the selected day for valid dates', () => {
      expect.assertions(2);
      component.startDate.set('2026-12-07');
      component.endDate.set('2026-12-13');
      expect(component.startDateLabel()).toBe('Selected day: Monday');
      expect(component.endDateLabel()).toBe('Selected day: Sunday');
    });

    it('should not show a label when the date is incomplete', () => {
      expect.assertions(1);
      component.startDate.set('2026-12');
      expect(component.startDateLabel()).toBeNull();
    });
  });

  describe('submitForm', () => {
    it('should emit the session details when the form is valid', async () => {
      expect.assertions(1);
      const submitSpy = jest.spyOn(component.submitForm, 'emit');
      await setInitialValues({ ...mockWeekCommencingSessionDetails, isOverbookingAllowed: true });

      submitForm();

      expect(submitSpy).toHaveBeenCalledWith({
        ...mockWeekCommencingSessionDetails,
        isOverbookingAllowed: true
      });
    });

    it('should emit required errors and not submit when the form is empty', () => {
      expect.assertions(2);
      const submitSpy = jest.spyOn(component.submitForm, 'emit');
      const errorsSpy = jest.spyOn(component.errors, 'emit');

      submitForm();

      expect(submitSpy).not.toHaveBeenCalled();
      expect(errorsSpy).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ message: 'Enter a start date' }),
          expect.objectContaining({ message: 'Enter an end date' }),
          expect.objectContaining({ message: 'Enter a capacity per week' })
        ])
      );
    });

    it('should emit errors when the start date is not a Monday and the end date is not a Sunday', async () => {
      expect.assertions(2);
      const submitSpy = jest.spyOn(component.submitForm, 'emit');
      const errorsSpy = jest.spyOn(component.errors, 'emit');
      await setInitialValues({
        ...mockWeekCommencingSessionDetails,
        startDate: '2026-12-08',
        endDate: '2026-12-19'
      });

      submitForm();

      expect(submitSpy).not.toHaveBeenCalled();
      expect(errorsSpy).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ message: 'Start date must be a Monday' }),
          expect.objectContaining({ message: 'End date must be a Sunday' })
        ])
      );
    });

    it('should emit an error when the start date is not a future Monday', async () => {
      expect.assertions(1);
      const errorsSpy = jest.spyOn(component.errors, 'emit');
      await setInitialValues({ ...mockWeekCommencingSessionDetails, startDate: '2026-11-30' });

      submitForm();

      expect(errorsSpy).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ message: 'Start date must be a future Monday' })
        ])
      );
    });

    it('should emit an error when the end date is more than 3 years after the start date', async () => {
      expect.assertions(1);
      const errorsSpy = jest.spyOn(component.errors, 'emit');
      await setInitialValues({ ...mockWeekCommencingSessionDetails, endDate: '2029-12-09' });

      submitForm();

      expect(errorsSpy).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ message: 'End date must be within 3 years of start date' })
        ])
      );
    });

    it.each([0, 1000])('should emit an error when the capacity is %s', async (capacityDays) => {
      expect.assertions(1);
      const errorsSpy = jest.spyOn(component.errors, 'emit');
      await setInitialValues({ ...mockWeekCommencingSessionDetails, capacityDays });

      submitForm();

      expect(errorsSpy).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ message: 'Enter a capacity between 1 and 999 days' })
        ])
      );
    });
  });
});
