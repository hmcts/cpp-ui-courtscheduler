import { Location } from '@angular/common';
import { Component, input, output, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideMockStore } from '@ngrx/store/testing';
import { ValidationError } from '@cpp/pdk';
import { OrganisationUnit, RotaBusinessType } from '@cpp/reference-data';
import {
  mockCrownBusinessTypes,
  mockCrownCourtCentre,
  mockCrownDurationBusinessType
} from '../../../../shared/mocks/mocks';
import { SelectCourtBusinessTypeContainer } from '../select-court-business-type/select-court-business-type.container';
import { SelectCourtBusinessTypeFormComponent } from '../../components/select-court-business-type-form/select-court-business-type-form.component';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';
import {
  CourtAndBusinessTypeFormValues,
  CourtAndBusinessTypeInitialValues
} from '../../model/create-week-commencing.model';

@Component({
  selector: 'select-court-business-type-form',
  template: ''
})
class MockSelectCourtBusinessTypeFormComponent {
  readonly initialValues = input<CourtAndBusinessTypeInitialValues | null>(null);
  readonly submitForm = output<CourtAndBusinessTypeFormValues>();
  readonly cleared = output<void>();
  readonly errors = output<ValidationError[] | null>();
}

describe('SelectCourtBusinessTypeContainer', () => {
  let component: SelectCourtBusinessTypeContainer;
  let fixture: ComponentFixture<SelectCourtBusinessTypeContainer>;
  let mockCreateWeekCommencingStore: {
    courtCentre: ReturnType<typeof signal<OrganisationUnit | null>>;
    businessType: ReturnType<typeof signal<RotaBusinessType | null>>;
    selectCourtAndBusinessType: jest.Mock;
    resetState: jest.Mock;
    navigateTo: jest.Mock;
  };
  let mockLocation: { back: jest.Mock };

  const getForm = () =>
    fixture.debugElement.query(By.directive(MockSelectCourtBusinessTypeFormComponent));

  beforeEach(async () => {
    mockCreateWeekCommencingStore = {
      courtCentre: signal<OrganisationUnit | null>(null),
      businessType: signal<RotaBusinessType | null>(null),
      selectCourtAndBusinessType: jest.fn(),
      resetState: jest.fn(),
      navigateTo: jest.fn()
    };
    mockLocation = { back: jest.fn() };

    await TestBed.configureTestingModule({
      providers: [
        provideMockStore({
          initialState: {
            referenceData: {
              rotaBusinessTypes: [...mockCrownBusinessTypes, mockCrownDurationBusinessType]
            }
          }
        }),
        { provide: CreateWeekCommencingStore, useValue: mockCreateWeekCommencingStore },
        { provide: Location, useValue: mockLocation }
      ],
      teardown: { destroyAfterEach: false }
    }).compileComponents();

    TestBed.overrideComponent(SelectCourtBusinessTypeContainer, {
      remove: { imports: [SelectCourtBusinessTypeFormComponent] },
      add: { imports: [MockSelectCourtBusinessTypeFormComponent] }
    });

    fixture = TestBed.createComponent(SelectCourtBusinessTypeContainer);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect.assertions(1);
    expect(component).toBeTruthy();
  });

  it('should match snapshot', () => {
    expect.assertions(1);
    fixture.detectChanges();
    expect(fixture).toMatchSnapshot();
  });

  describe('handleSubmitForm', () => {
    it('should store the court and business type and navigate to session details', () => {
      expect.assertions(2);

      component.handleSubmitForm({
        courtCentre: mockCrownCourtCentre,
        rotaBusinessTypeCode: mockCrownDurationBusinessType.typeCode
      });

      expect(mockCreateWeekCommencingStore.selectCourtAndBusinessType).toHaveBeenCalledWith(
        mockCrownCourtCentre,
        mockCrownDurationBusinessType
      );
      expect(mockCreateWeekCommencingStore.navigateTo).toHaveBeenCalledWith([
        '/create-week-commencing',
        'session-details'
      ]);
    });
  });

  describe('handleBackLink', () => {
    it('should navigate back', () => {
      expect.assertions(1);

      component.handleBackLink();

      expect(mockLocation.back).toHaveBeenCalled();
    });
  });

  describe('initialValues computed', () => {
    it('should return null values when nothing is stored', () => {
      expect.assertions(1);
      expect(component.initialValues()).toEqual({ courtCentre: null, rotaBusinessTypeCode: null });
    });

    it('should return the stored court centre and business type code', () => {
      expect.assertions(1);
      mockCreateWeekCommencingStore.courtCentre.set(mockCrownCourtCentre);
      mockCreateWeekCommencingStore.businessType.set(mockCrownDurationBusinessType);

      expect(component.initialValues()).toEqual({
        courtCentre: mockCrownCourtCentre,
        rotaBusinessTypeCode: mockCrownDurationBusinessType.typeCode
      });
    });
  });

  describe('form outputs', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should call handleSubmitForm when the form is submitted', () => {
      expect.assertions(1);
      const handleSubmitSpy = jest.spyOn(component, 'handleSubmitForm');
      const formValues: CourtAndBusinessTypeFormValues = {
        courtCentre: mockCrownCourtCentre,
        rotaBusinessTypeCode: mockCrownDurationBusinessType.typeCode
      };

      getForm().triggerEventHandler('submitForm', formValues);

      expect(handleSubmitSpy).toHaveBeenCalledWith(formValues);
    });

    it('should reset the store when the form is cleared', () => {
      expect.assertions(1);

      getForm().triggerEventHandler('cleared');

      expect(mockCreateWeekCommencingStore.resetState).toHaveBeenCalled();
    });

    it('should show the error summary when the form emits errors', () => {
      expect.assertions(1);

      getForm().triggerEventHandler('errors', [
        { id: 'courtCentre', message: 'Select a court from the list' }
      ]);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain('Select a court from the list');
    });

    it('should clear errors when the form emits null errors', () => {
      expect.assertions(1);

      getForm().triggerEventHandler('errors', null);

      expect(component.errors()).toEqual([]);
    });
  });
});
