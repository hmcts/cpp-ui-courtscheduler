import { Component, input, output, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ValidationError } from '@cpp/pdk';
import { OrganisationUnit } from '@cpp/reference-data';
import {
  mockCrownCourtCentre,
  mockWeekCommencingSessionDetails
} from '../../../../shared/mocks/mocks';
import { SessionDetailsContainer } from '../session-details/session-details.container';
import { SessionDetailsFormComponent } from '../../components/session-details-form/session-details-form.component';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';
import { WeekCommencingSessionDetails } from '../../model/create-week-commencing.model';

@Component({
  selector: 'session-details-form',
  template: ''
})
class MockSessionDetailsFormComponent {
  readonly initialValues = input<WeekCommencingSessionDetails | null>(null);
  readonly submitForm = output<WeekCommencingSessionDetails>();
  readonly errors = output<ValidationError[] | null>();
}

describe('SessionDetailsContainer', () => {
  let component: SessionDetailsContainer;
  let fixture: ComponentFixture<SessionDetailsContainer>;
  let mockCreateWeekCommencingStore: {
    courtCentre: ReturnType<typeof signal<OrganisationUnit | null>>;
    businessTypeLabel: ReturnType<typeof signal<string | null>>;
    sessionDetails: ReturnType<typeof signal<WeekCommencingSessionDetails | null>>;
    setSessionDetails: jest.Mock;
    navigateTo: jest.Mock;
  };

  const getForm = () => fixture.debugElement.query(By.directive(MockSessionDetailsFormComponent));

  beforeEach(async () => {
    mockCreateWeekCommencingStore = {
      courtCentre: signal<OrganisationUnit | null>(mockCrownCourtCentre),
      businessTypeLabel: signal<string | null>('Crown Duration Business Type 1'),
      sessionDetails: signal<WeekCommencingSessionDetails | null>(null),
      setSessionDetails: jest.fn(),
      navigateTo: jest.fn()
    };

    await TestBed.configureTestingModule({
      providers: [{ provide: CreateWeekCommencingStore, useValue: mockCreateWeekCommencingStore }],
      teardown: { destroyAfterEach: false }
    }).compileComponents();

    TestBed.overrideComponent(SessionDetailsContainer, {
      remove: { imports: [SessionDetailsFormComponent] },
      add: { imports: [MockSessionDetailsFormComponent] }
    });

    fixture = TestBed.createComponent(SessionDetailsContainer);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
    expect(fixture).toMatchSnapshot();
  });

  it('should show the selected business type in the heading', () => {
    expect.assertions(1);
    expect(
      fixture.nativeElement.querySelector('[data-test-id="session-details-heading"]').textContent
    ).toContain('Week commencing sessions for Crown Duration Business Type 1');
  });

  it('should show the court and business type details read-only', () => {
    expect.assertions(3);
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Court and business type details');
    expect(text).toContain(mockCrownCourtCentre.oucodeL3Name);
    expect(text).toContain('Crown Duration Business Type 1');
  });

  it('should pass the stored session details to the form', () => {
    expect.assertions(1);
    mockCreateWeekCommencingStore.sessionDetails.set(mockWeekCommencingSessionDetails);
    fixture.detectChanges();

    expect(getForm().componentInstance.initialValues()).toEqual(mockWeekCommencingSessionDetails);
  });

  describe('handleSubmitForm', () => {
    it('should store the session details and navigate to the summary', () => {
      expect.assertions(2);

      component.handleSubmitForm(mockWeekCommencingSessionDetails);

      expect(mockCreateWeekCommencingStore.setSessionDetails).toHaveBeenCalledWith(
        mockWeekCommencingSessionDetails
      );
      expect(mockCreateWeekCommencingStore.navigateTo).toHaveBeenCalledWith([
        '/create-week-commencing',
        'summary'
      ]);
    });
  });

  describe('handleBackLink', () => {
    it('should navigate to the select court and business type page', () => {
      expect.assertions(1);

      component.handleBackLink();

      expect(mockCreateWeekCommencingStore.navigateTo).toHaveBeenCalledWith([
        '/create-week-commencing'
      ]);
    });
  });

  describe('form outputs', () => {
    it('should call handleSubmitForm when the form is submitted', () => {
      expect.assertions(1);
      const handleSubmitSpy = jest.spyOn(component, 'handleSubmitForm');

      getForm().triggerEventHandler('submitForm', mockWeekCommencingSessionDetails);

      expect(handleSubmitSpy).toHaveBeenCalledWith(mockWeekCommencingSessionDetails);
    });

    it('should show the error summary when the form emits errors', () => {
      expect.assertions(1);

      getForm().triggerEventHandler('errors', [{ id: 'startDate', message: 'Enter a start date' }]);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain('Enter a start date');
    });

    it('should clear errors when the form emits null errors', () => {
      expect.assertions(1);

      getForm().triggerEventHandler('errors', null);

      expect(component.errors()).toEqual([]);
    });
  });
});
