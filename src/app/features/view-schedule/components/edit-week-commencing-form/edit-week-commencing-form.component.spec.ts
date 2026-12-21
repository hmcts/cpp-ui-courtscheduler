import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideMockStore } from '@ngrx/store/testing';
import {
  mockCourtScheduleSession,
  mockCrownBusinessTypes,
  mockCrownDurationBusinessType
} from '../../../../shared';
import { JurisdictionType } from '../../../../shared/model/jurisdiction';
import { CourtScheduleSession } from '../../model/view-schedule.model';
import { EditWeekCommencingFormComponent } from './edit-week-commencing-form.component';

describe('EditWeekCommencingFormComponent', () => {
  let component: EditWeekCommencingFormComponent;
  let fixture: ComponentFixture<EditWeekCommencingFormComponent>;

  const weekCommencingSession: CourtScheduleSession = {
    ...mockCourtScheduleSession,
    jurisdiction: JurisdictionType.CROWN,
    isWeekCommencing: true,
    businessType: mockCrownDurationBusinessType.typeCode,
    businessDescription: mockCrownDurationBusinessType.typeDescription,
    maxDuration: 1080,
    totalBooked: 0,
    isOverbookingAllowed: true
  };

  const setSession = async (session: CourtScheduleSession) => {
    fixture.componentRef.setInput('sessionToEdit', session);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  const submitForm = () => {
    fixture.debugElement.query(By.css('form')).triggerEventHandler('submit', {});
    fixture.detectChanges();
  };

  const query = (selector: string): HTMLElement | null =>
    fixture.debugElement.nativeElement.querySelector(selector);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditWeekCommencingFormComponent],
      providers: [
        provideMockStore({
          initialState: {
            referenceData: {
              rotaBusinessTypes: [...mockCrownBusinessTypes, mockCrownDurationBusinessType]
            }
          }
        })
      ],
      teardown: { destroyAfterEach: false }
    }).compileComponents();

    fixture = TestBed.createComponent(EditWeekCommencingFormComponent);
    component = fixture.componentInstance;
    await setSession(weekCommencingSession);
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

  it('should convert the capacity from minutes to days', () => {
    expect.assertions(1);
    expect(component.capacityDays()).toBe(3);
  });

  describe('submitForm', () => {
    it('should emit the session current values when submitted unchanged', () => {
      expect.assertions(1);
      const submitSpy = jest.spyOn(component.submitForm, 'emit');

      submitForm();

      expect(submitSpy).toHaveBeenCalledWith({
        businessType: mockCrownDurationBusinessType.typeCode,
        capacityDays: 3,
        isOverbookingAllowed: true
      });
    });

    it('should emit a required error and not submit when the capacity is cleared', async () => {
      expect.assertions(2);
      const submitSpy = jest.spyOn(component.submitForm, 'emit');
      const errorsSpy = jest.spyOn(component.errors, 'emit');
      const capacityInput = query('[data-test-id="capacity-days"]') as HTMLInputElement;
      capacityInput.value = '';
      capacityInput.dispatchEvent(new Event('input'));
      await fixture.whenStable();

      submitForm();

      expect(submitSpy).not.toHaveBeenCalled();
      expect(errorsSpy).toHaveBeenCalledWith(
        expect.arrayContaining([expect.objectContaining({ message: 'Enter a capacity per week' })])
      );
    });
  });

  describe('when hearings are booked', () => {
    beforeEach(async () => {
      await setSession({ ...weekCommencingSession, totalBooked: 360 });
    });

    it('should show the business type as read only', () => {
      expect.assertions(2);
      expect(query('[data-test-id="business-type-select"]')).toBeNull();
      expect(query('[data-test-id="business-type-read-only"]').textContent.trim()).toBe(
        mockCrownDurationBusinessType.typeDescription
      );
    });

    it('should submit the session business type', () => {
      expect.assertions(1);
      const submitSpy = jest.spyOn(component.submitForm, 'emit');

      submitForm();

      expect(submitSpy).toHaveBeenCalledWith(
        expect.objectContaining({ businessType: mockCrownDurationBusinessType.typeCode })
      );
    });
  });
});
