import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganisationUnit } from '@cpp/reference-data';
import {
  mockCrownCourtCentre,
  mockCrownDurationBusinessType
} from '../../../../shared/mocks/mocks';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';
import { ConfirmationContainer } from '../confirmation/confirmation.container';

describe('ConfirmationContainer', () => {
  let component: ConfirmationContainer;
  let fixture: ComponentFixture<ConfirmationContainer>;
  let mockCreateWeekCommencingStore: {
    courtCentre: ReturnType<typeof signal<OrganisationUnit | null>>;
    businessTypeLabel: ReturnType<typeof signal<string | null>>;
    navigateTo: jest.Mock;
  };

  beforeEach(async () => {
    mockCreateWeekCommencingStore = {
      courtCentre: signal<OrganisationUnit | null>(mockCrownCourtCentre),
      businessTypeLabel: signal<string | null>(mockCrownDurationBusinessType.typeDescription),
      navigateTo: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ConfirmationContainer],
      providers: [{ provide: CreateWeekCommencingStore, useValue: mockCreateWeekCommencingStore }],
      teardown: { destroyAfterEach: false }
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmationContainer);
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

  describe('successMessage computed', () => {
    it('should include the court and business type', () => {
      expect.assertions(1);
      expect(component.successMessage()).toBe(
        `Week commencing sessions added to ${mockCrownCourtCentre.oucodeL3Name} for ${mockCrownDurationBusinessType.typeDescription}`
      );
    });
  });

  describe('handleCreateNewSessions', () => {
    it('should navigate to the start of the journey when Create new week commencing sessions is clicked', () => {
      expect.assertions(1);
      fixture.nativeElement.querySelector('[data-test-id="create-new-sessions-button"]').click();
      expect(mockCreateWeekCommencingStore.navigateTo).toHaveBeenCalledWith([
        '/create-week-commencing'
      ]);
    });
  });
});
