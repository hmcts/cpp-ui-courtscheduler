import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SessionDetailsContainer } from '../session-details/session-details.container';
import { CreateWeekCommencingStore } from '../../store/create-week-commencing.store';

describe('SessionDetailsContainer', () => {
  let component: SessionDetailsContainer;
  let fixture: ComponentFixture<SessionDetailsContainer>;
  let mockCreateWeekCommencingStore: {
    businessTypeLabel: ReturnType<typeof signal<string | null>>;
    navigateTo: jest.Mock;
  };

  beforeEach(async () => {
    mockCreateWeekCommencingStore = {
      businessTypeLabel: signal<string | null>('Crown Duration Business Type 1'),
      navigateTo: jest.fn()
    };

    await TestBed.configureTestingModule({
      providers: [{ provide: CreateWeekCommencingStore, useValue: mockCreateWeekCommencingStore }],
      teardown: { destroyAfterEach: false }
    }).compileComponents();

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

  describe('handleBackLink', () => {
    it('should navigate to the select court and business type page', () => {
      expect.assertions(1);

      component.handleBackLink();

      expect(mockCreateWeekCommencingStore.navigateTo).toHaveBeenCalledWith([
        '/create-week-commencing'
      ]);
    });
  });
});
