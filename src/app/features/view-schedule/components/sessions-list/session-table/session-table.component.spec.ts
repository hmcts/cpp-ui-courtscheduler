import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SessionTableComponent } from './session-table.component';
import { SessionDurationCellComponent } from './cells/session-duration-cell.component';
import { mockCourtScheduleResponse } from '../../../../../shared';
import {
  CourtScheduleSession,
  CourtScheduleSessionSortFieldsKeys
} from '../../../model/view-schedule.model';
import * as sessionUtils from '../../../../../shared/utils/sessions-sort-utils';
import * as sessionCriteriaUtils from '../../../../../shared/utils/session-criteria.utils';
import { Component, input } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';

@Component({
  selector: 'session-duration-cell',
  template: '<div>Mock Duration</div>'
})
class MockSessionDurationCellComponent {
  session = input.required<CourtScheduleSession>();
}

describe('SessionTableComponent', () => {
  let component: SessionTableComponent;
  let fixture: ComponentFixture<SessionTableComponent>;
  const mockSessions = mockCourtScheduleResponse.courtSchedules[0].sessions;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SessionTableComponent],
      providers: [provideMockStore()]
    })
      .overrideComponent(SessionTableComponent, {
        remove: {
          imports: [SessionDurationCellComponent]
        },
        add: {
          imports: [MockSessionDurationCellComponent]
        }
      })
      .compileComponents();

    fixture = TestBed.createComponent(SessionTableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('sessions', mockSessions);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize sortedSessions with sessions input when no sort is applied', () => {
    expect(component.sortedSessions().length).toBe(mockSessions.length);
    expect(component.currentSortField()).toBeNull();
    expect(component.sortedSessions()).toEqual(mockSessions);
  });

  it('should handle sort correctly by setting sort state', () => {
    const sortedResult = [...mockSessions].reverse();
    spyOn(sessionUtils, 'sortSessions').and.returnValue(sortedResult);

    const sessionsBeforeSort = component.sessions();

    component.handleSort('sessionDate' as CourtScheduleSessionSortFieldsKeys, 'asc');

    expect(component.currentSortField()).toBe('sessionDate');
    expect(component.currentSortOrder()).toBe('asc');

    const sorted = component.sortedSessions();

    expect(sessionUtils.sortSessions).toHaveBeenCalledWith(
      sessionsBeforeSort,
      'sessionDate',
      'asc'
    );
    expect(sorted).toEqual(sortedResult);
  });

  it('should reset sort state when sessions input changes', () => {
    component.handleSort('sessionDate' as CourtScheduleSessionSortFieldsKeys, 'desc');
    expect(component.currentSortField()).toBe('sessionDate');
    expect(component.currentSortOrder()).toBe('desc');

    const newSessions = [...mockSessions, mockSessions[0]];
    fixture.componentRef.setInput('sessions', newSessions);
    fixture.detectChanges();

    expect(component.currentSortField()).toBeNull();
    expect(component.currentSortOrder()).toBe('asc');
    expect(component.sortedSessions()).toEqual(newSessions);
  });

  it('should return unsorted sessions when currentSortField is null', () => {
    expect(component.currentSortField()).toBeNull();
    expect(component.sortedSessions()).toEqual(mockSessions);
  });

  it('should emit action when handleAction is called', () => {
    spyOn(component.onAction, 'emit');
    const session = mockSessions[0];

    component.handleAction(session, 'edit');

    expect(component.onAction.emit).toHaveBeenCalledWith({
      session,
      action: 'edit'
    });
  });

  it('should compute allSessionsSelected when all eligible sessions are selected', () => {
    spyOn(sessionCriteriaUtils, 'canBeRemoved').and.returnValue(true);
    const selectedIds = mockSessions.map((s) => s.courtScheduleId);
    fixture.componentRef.setInput('allSelectedSessionIds', selectedIds);
    fixture.detectChanges();

    expect(component.allSessionsSelected()).toBe(true);
  });

  it('should compute allSessionsSelected as false when no sessions are selected', () => {
    spyOn(sessionCriteriaUtils, 'canBeRemoved').and.returnValue(true);
    fixture.componentRef.setInput('allSelectedSessionIds', []);
    fixture.detectChanges();

    expect(component.allSessionsSelected()).toBe(false);
  });

  it('should emit select all change with eligible session ids', () => {
    spyOn(sessionCriteriaUtils, 'canBeRemoved').and.returnValue(true);
    spyOn(component.onSelectAllChange, 'emit');
    fixture.detectChanges();

    component.handleSelectAll(true);

    expect(component.onSelectAllChange.emit).toHaveBeenCalledWith({
      allSelected: true,
      sessionIds: component.eligibleSessionIds()
    });
  });

  describe('Session Eligibility', () => {
    it('should return true for isSelectionEnabled when session can be removed', () => {
      spyOn(sessionCriteriaUtils, 'canBeRemoved').and.returnValue(true);
      const session = mockSessions[0];

      expect(component.isSelectionEnabled(session)).toBe(true);
      expect(sessionCriteriaUtils.canBeRemoved).toHaveBeenCalledWith(session);
    });

    it('should return false for isSelectionEnabled when session cannot be removed', () => {
      spyOn(sessionCriteriaUtils, 'canBeRemoved').and.returnValue(false);
      const session = mockSessions[0];

      expect(component.isSelectionEnabled(session)).toBe(false);
      expect(sessionCriteriaUtils.canBeRemoved).toHaveBeenCalledWith(session);
    });

    it('should return true for isActionVisible with edit action when session can be edited', () => {
      spyOn(sessionCriteriaUtils, 'canBeEdited').and.returnValue(true);
      const session = mockSessions[0];

      expect(component.isActionVisible(session, 'edit')).toBe(true);
      expect(sessionCriteriaUtils.canBeEdited).toHaveBeenCalledWith(session);
    });

    it('should return false for isActionVisible with edit action when session cannot be edited', () => {
      spyOn(sessionCriteriaUtils, 'canBeEdited').and.returnValue(false);
      const session = mockSessions[0];

      expect(component.isActionVisible(session, 'edit')).toBe(false);
      expect(sessionCriteriaUtils.canBeEdited).toHaveBeenCalledWith(session);
    });

    it('should return true for isActionVisible with remove action when session can be removed', () => {
      spyOn(sessionCriteriaUtils, 'canBeRemoved').and.returnValue(true);
      const session = mockSessions[0];

      expect(component.isActionVisible(session, 'remove')).toBe(true);
      expect(sessionCriteriaUtils.canBeRemoved).toHaveBeenCalledWith(session);
    });

    it('should return false for isActionVisible with remove action when session cannot be removed', () => {
      spyOn(sessionCriteriaUtils, 'canBeRemoved').and.returnValue(false);
      const session = mockSessions[0];

      expect(component.isActionVisible(session, 'remove')).toBe(false);
      expect(sessionCriteriaUtils.canBeRemoved).toHaveBeenCalledWith(session);
    });

    it('should return false for isActionVisible with unknown action', () => {
      const session = mockSessions[0];

      expect(component.isActionVisible(session, 'unknown')).toBe(false);
    });
  });
  describe('week commencing sessions', () => {
    const future = new Date();
    future.setDate(future.getDate() + 14);
    const past = new Date();
    past.setDate(past.getDate() - 14);
    const toDateString = (date: Date) => date.toISOString().split('T')[0];

    const weekCommencingSession: CourtScheduleSession = {
      ...mockSessions[0],
      courtScheduleId: 'wc',
      sessionDate: toDateString(future),
      isDraft: true,
      isWeekCommencing: true,
      totalBooked: 0
    };

    const setSessions = (sessions: CourtScheduleSession[]) => {
      fixture.componentRef.setInput('sessions', sessions);
      fixture.detectChanges();
    };

    it.each([
      [{ isDraft: true, isWeekCommencing: true }, 'Week commencing'],
      [{ isDraft: true, isWeekCommencing: false }, 'Draft'],
      [{ isDraft: false, isWeekCommencing: false }, 'Assigned']
    ])('should give the status of a %o session as %s', (overrides, status) => {
      expect(component.getStatusLabel({ ...weekCommencingSession, ...overrides })).toBe(status);
    });

    it('should show Edit and Remove for a future session without hearings', () => {
      expect(component.isActionVisible(weekCommencingSession, 'edit')).toBe(true);
      expect(component.isActionVisible(weekCommencingSession, 'remove')).toBe(true);
      expect(component.isSelectionEnabled(weekCommencingSession)).toBe(true);
    });

    it('should show only Edit and disable selection for a future session with hearings', () => {
      const session = { ...weekCommencingSession, totalBooked: 1 };

      expect(component.isActionVisible(session, 'edit')).toBe(true);
      expect(component.isActionVisible(session, 'remove')).toBe(false);
      expect(component.isSelectionEnabled(session)).toBe(false);
    });

    it('should show no actions and disable selection for a past session', () => {
      const session = { ...weekCommencingSession, sessionDate: toDateString(past) };

      expect(component.isActionVisible(session, 'edit')).toBe(false);
      expect(component.isActionVisible(session, 'remove')).toBe(false);
      expect(component.isSelectionEnabled(session)).toBe(false);
    });

    it('should order sessions by date with fixed date sessions first on the same date', () => {
      const fixedSameDay = {
        ...weekCommencingSession,
        courtScheduleId: 'fixed',
        isWeekCommencing: false
      };
      const earlier = {
        ...weekCommencingSession,
        courtScheduleId: 'earlier',
        sessionDate: toDateString(past)
      };
      setSessions([weekCommencingSession, fixedSameDay, earlier]);

      expect(component.sortedSessions().map((s) => s.courtScheduleId)).toEqual([
        'earlier',
        'fixed',
        'wc'
      ]);
    });

    it.each([
      [
        'ineligibleWeekCommencing',
        'Session is a week commencing session and cannot be assigned to a courtroom'
      ],
      [
        'ineligibleWeekCommencingJudiciary',
        'Session is a week commencing session and cannot be assigned judiciary'
      ],
      ['ineligibleAssigned', 'Session is already assigned to a courtroom'],
      [null, 'Session is already assigned to a courtroom']
    ])('should give the ineligible label for the %s rule as "%s"', (rule, label) => {
      fixture.componentRef.setInput('ineligibleRule', rule);

      expect(component.ineligibleLabel()).toBe(label);
    });

    it('should render week commencing, draft and assigned sessions', () => {
      const sessionDate = '2027-01-04';
      fixture.componentRef.setInput('config', {
        showSelectionColumn: false,
        showActionsColumn: false,
        showCourtroomAssignment: true,
        showPanel: false
      });
      fixture.componentRef.setInput('ineligibleSessionIds', ['wc']);
      fixture.componentRef.setInput('ineligibleRule', 'ineligibleWeekCommencing');
      setSessions([
        { ...weekCommencingSession, sessionDate },
        {
          ...weekCommencingSession,
          sessionDate,
          courtScheduleId: 'draft',
          isWeekCommencing: false
        },
        {
          ...weekCommencingSession,
          sessionDate,
          courtScheduleId: 'assigned',
          isDraft: false,
          isWeekCommencing: false
        }
      ]);

      expect(fixture).toMatchSnapshot();
    });
  });
});
