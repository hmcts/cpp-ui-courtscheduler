import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NgForm } from '@angular/forms';
import { provideMockStore } from '@ngrx/store/testing';
import {
  mockCrownBusinessTypes,
  mockCrownCourtCentre,
  mockCrownDurationBusinessType,
  mockMagistratesBusinessTypes
} from '../../../../shared/mocks/mocks';
import { SelectCourtBusinessTypeFormComponent } from '../select-court-business-type-form/select-court-business-type-form.component';

describe('SelectCourtBusinessTypeFormComponent', () => {
  let component: SelectCourtBusinessTypeFormComponent;
  let fixture: ComponentFixture<SelectCourtBusinessTypeFormComponent>;

  const submitForm = () => {
    fixture.debugElement.query(By.css('form')).triggerEventHandler('submit', {});
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectCourtBusinessTypeFormComponent],
      providers: [
        provideMockStore({
          initialState: {
            referenceData: {
              rotaBusinessTypes: [
                ...mockCrownBusinessTypes,
                mockCrownDurationBusinessType,
                ...mockMagistratesBusinessTypes
              ]
            }
          }
        })
      ],
      teardown: { destroyAfterEach: false }
    }).compileComponents();

    fixture = TestBed.createComponent(SelectCourtBusinessTypeFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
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

  describe('submitForm', () => {
    it('should emit the selected court and business type when the form is valid', async () => {
      expect.assertions(1);
      const submitSpy = jest.spyOn(component.submitForm, 'emit');
      fixture.componentRef.setInput('initialValues', {
        courtCentre: mockCrownCourtCentre,
        rotaBusinessTypeCode: mockCrownDurationBusinessType.typeCode
      });
      fixture.detectChanges();
      await fixture.whenStable();

      submitForm();

      expect(submitSpy).toHaveBeenCalledWith({
        courtCentre: mockCrownCourtCentre,
        rotaBusinessTypeCode: mockCrownDurationBusinessType.typeCode
      });
    });

    it('should emit errors and not submit when the form is empty', () => {
      expect.assertions(2);
      const submitSpy = jest.spyOn(component.submitForm, 'emit');
      const errorsSpy = jest.spyOn(component.errors, 'emit');

      submitForm();

      expect(submitSpy).not.toHaveBeenCalled();
      expect(errorsSpy).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ message: 'Select a court from the list' }),
          expect.objectContaining({ message: 'Select a business type from the list' })
        ])
      );
    });
  });

  describe('clearForm', () => {
    it('should reset the form, clear errors and emit cleared when Clear is clicked', () => {
      expect.assertions(3);
      const ngForm = fixture.debugElement.query(By.css('form')).injector.get(NgForm);
      const resetSpy = jest.spyOn(ngForm, 'resetForm');
      const errorsSpy = jest.spyOn(component.errors, 'emit');
      const clearedSpy = jest.spyOn(component.cleared, 'emit');

      fixture.nativeElement.querySelector('[data-test-id="clear-link"]').click();

      expect(resetSpy).toHaveBeenCalled();
      expect(errorsSpy).toHaveBeenCalledWith([]);
      expect(clearedSpy).toHaveBeenCalled();
    });
  });
});
