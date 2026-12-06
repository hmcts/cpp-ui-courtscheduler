import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  mockCrownCourtCentre,
  mockCrownDurationBusinessType,
  mockWeekCommencingSessionDetails
} from '../../../../shared/mocks/mocks';
import { WeekCommencingSummaryComponent } from '../week-commencing-summary/week-commencing-summary.component';

describe('WeekCommencingSummaryComponent', () => {
  let component: WeekCommencingSummaryComponent;
  let fixture: ComponentFixture<WeekCommencingSummaryComponent>;

  const getText = (testId: string): string =>
    fixture.nativeElement.querySelector(`[data-test-id="${testId}"]`)?.textContent.trim();

  const setSessionDetails = (sessionDetails = mockWeekCommencingSessionDetails) => {
    fixture.componentRef.setInput('sessionDetails', sessionDetails);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeekCommencingSummaryComponent],
      teardown: { destroyAfterEach: false }
    }).compileComponents();

    fixture = TestBed.createComponent(WeekCommencingSummaryComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('courtCentre', mockCrownCourtCentre);
    fixture.componentRef.setInput(
      'businessTypeLabel',
      mockCrownDurationBusinessType.typeDescription
    );
    setSessionDetails();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect.assertions(1);
    expect(component).toBeTruthy();
  });

  it('should render correctly', () => {
    expect.assertions(1);
    expect(fixture).toMatchSnapshot();
  });

  describe('court and business type details', () => {
    it('should show the court and business type', () => {
      expect.assertions(2);
      expect(getText('court')).toBe(mockCrownCourtCentre.oucodeL3Name);
      expect(getText('business-type')).toBe(mockCrownDurationBusinessType.typeDescription);
    });

    it('should emit changeCourtAndBusinessType when Change is clicked', () => {
      expect.assertions(1);
      const changeSpy = jest.spyOn(component.changeCourtAndBusinessType, 'emit');

      fixture.nativeElement
        .querySelector('[data-test-id="change-court-and-business-type-link"]')
        .click();

      expect(changeSpy).toHaveBeenCalled();
    });
  });

  describe('session details', () => {
    it('should show the start and end dates as day month year', () => {
      expect.assertions(2);
      expect(getText('start-date')).toBe('7 December 2026');
      expect(getText('end-date')).toBe('26 December 2027');
    });

    it.each([
      [1, '1 day'],
      [5, '5 days']
    ])('should show a capacity of %s as %s', (capacityDays, expected) => {
      expect.assertions(1);
      setSessionDetails({ ...mockWeekCommencingSessionDetails, capacityDays });
      expect(getText('capacity-days').replace(/\s+/g, ' ')).toBe(expected);
    });

    it.each([
      [true, 'Yes'],
      [false, 'No']
    ])('should show overbooking allowed %s as %s', (isOverbookingAllowed, expected) => {
      expect.assertions(1);
      setSessionDetails({ ...mockWeekCommencingSessionDetails, isOverbookingAllowed });
      expect(getText('overbooking')).toBe(expected);
    });

    it('should emit changeSessionDetails when Change is clicked', () => {
      expect.assertions(1);
      const changeSpy = jest.spyOn(component.changeSessionDetails, 'emit');

      fixture.nativeElement.querySelector('[data-test-id="change-session-details-link"]').click();

      expect(changeSpy).toHaveBeenCalled();
    });

    it('should not show session details when they are not set', () => {
      expect.assertions(1);
      setSessionDetails(null);
      expect(
        fixture.nativeElement.querySelector('[data-test-id="session-details-summary"]')
      ).toBeNull();
    });
  });
});
