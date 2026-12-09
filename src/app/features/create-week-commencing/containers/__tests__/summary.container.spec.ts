import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OrganisationUnit } from '@cpp/reference-data';
import {
  mockCrownCourtCentre,
  mockWeekCommencingSessionDetails
} from '../../../../shared/mocks/mocks';
import { WeekCommencingSummaryComponent } from '../../components/week-commencing-summary/week-commencing-summary.component';
import { WeekCommencingSessionDetails } from '../../model/create-week-commencing.model';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';
import { SummaryContainer } from '../summary/summary.container';

describe('SummaryContainer', () => {
  let component: SummaryContainer;
  let fixture: ComponentFixture<SummaryContainer>;
  let mockCreateWeekCommencingStore: {
    courtCentre: ReturnType<typeof signal<OrganisationUnit | null>>;
    businessTypeLabel: ReturnType<typeof signal<string | null>>;
    sessionDetails: ReturnType<typeof signal<WeekCommencingSessionDetails | null>>;
    isCreatingSessions: ReturnType<typeof signal<boolean>>;
    submissionError: ReturnType<typeof signal<string | null>>;
    createSessions: jest.Mock;
    clearSubmissionError: jest.Mock;
    navigateTo: jest.Mock;
  };

  const getConfirmButton = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('[data-test-id="confirm-create-sessions-button"]');

  beforeEach(async () => {
    mockCreateWeekCommencingStore = {
      courtCentre: signal<OrganisationUnit | null>(mockCrownCourtCentre),
      businessTypeLabel: signal<string | null>('Crown Duration Business Type 1'),
      sessionDetails: signal<WeekCommencingSessionDetails | null>(mockWeekCommencingSessionDetails),
      isCreatingSessions: signal(false),
      submissionError: signal<string | null>(null),
      createSessions: jest.fn(),
      clearSubmissionError: jest.fn(),
      navigateTo: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [SummaryContainer],
      providers: [{ provide: CreateWeekCommencingStore, useValue: mockCreateWeekCommencingStore }],
      teardown: { destroyAfterEach: false }
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryContainer);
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
      fixture.nativeElement.querySelector('[data-test-id="summary-heading"]').textContent
    ).toContain('Week commencing sessions summary for Crown Duration Business Type 1');
  });

  it('should pass the store selections to the summary', () => {
    expect.assertions(3);
    const summary = fixture.debugElement.query(By.directive(WeekCommencingSummaryComponent))
      .componentInstance as WeekCommencingSummaryComponent;

    expect(summary.courtCentre()).toEqual(mockCrownCourtCentre);
    expect(summary.businessTypeLabel()).toBe('Crown Duration Business Type 1');
    expect(summary.sessionDetails()).toEqual(mockWeekCommencingSessionDetails);
  });

  describe('errors computed', () => {
    it('should be empty when there is no submission error', () => {
      expect.assertions(2);
      expect(component.errors()).toEqual([]);
      expect(fixture.nativeElement.querySelector('pdk-error-summary')).toBeNull();
    });

    it('should show the submission error in the error summary', () => {
      expect.assertions(2);
      mockCreateWeekCommencingStore.submissionError.set('Session to be added has a duplicate');
      fixture.detectChanges();

      expect(component.errors()).toEqual([
        { id: 'confirm-create-sessions-button', message: 'Session to be added has a duplicate' }
      ]);
      expect(fixture.nativeElement.querySelector('pdk-error-summary')).toBeTruthy();
    });
  });

  describe('handleConfirm', () => {
    it('should create the sessions when Confirm and create sessions is clicked', () => {
      expect.assertions(1);
      getConfirmButton().click();
      expect(mockCreateWeekCommencingStore.createSessions).toHaveBeenCalledWith({
        onCreateSuccess: expect.any(Function)
      });
    });

    it('should navigate to the confirmation page when the sessions are created', () => {
      expect.assertions(1);
      mockCreateWeekCommencingStore.createSessions.mockImplementation(({ onCreateSuccess }) =>
        onCreateSuccess()
      );

      component.handleConfirm();

      expect(mockCreateWeekCommencingStore.navigateTo).toHaveBeenCalledWith([
        '/create-week-commencing',
        'confirmation'
      ]);
    });

    it('should disable the button while the sessions are being created', () => {
      expect.assertions(1);
      mockCreateWeekCommencingStore.isCreatingSessions.set(true);
      fixture.detectChanges();
      expect(getConfirmButton().disabled).toBe(true);
    });
  });

  describe('handleChangeCourtAndBusinessType', () => {
    it('should navigate to the select court and business type page', () => {
      expect.assertions(1);
      fixture.debugElement
        .query(By.directive(WeekCommencingSummaryComponent))
        .triggerEventHandler('changeCourtAndBusinessType');

      expect(mockCreateWeekCommencingStore.navigateTo).toHaveBeenCalledWith([
        '/create-week-commencing'
      ]);
    });
  });

  describe('handleChangeSessionDetails', () => {
    it('should navigate to the session details page', () => {
      expect.assertions(1);
      fixture.debugElement
        .query(By.directive(WeekCommencingSummaryComponent))
        .triggerEventHandler('changeSessionDetails');

      expect(mockCreateWeekCommencingStore.navigateTo).toHaveBeenCalledWith([
        '/create-week-commencing',
        'session-details'
      ]);
    });
  });

  describe('handleBackLink', () => {
    it('should navigate to the session details page', () => {
      expect.assertions(1);

      component.handleBackLink();

      expect(mockCreateWeekCommencingStore.navigateTo).toHaveBeenCalledWith([
        '/create-week-commencing',
        'session-details'
      ]);
    });
  });

  describe('ngOnDestroy', () => {
    it('should clear the submission error', () => {
      expect.assertions(1);
      component.ngOnDestroy();
      expect(mockCreateWeekCommencingStore.clearSubmissionError).toHaveBeenCalled();
    });
  });
});
