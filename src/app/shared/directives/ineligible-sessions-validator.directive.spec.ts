import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Component } from '@angular/core';
import { FormControl } from '@angular/forms';
import { IneligibleSessionsValidatorDirective } from './ineligible-sessions-validator.directive';
import {
  BulkActionType,
  CourtScheduleSession
} from '../../features/view-schedule/model/view-schedule.model';

const session = (overrides: Partial<CourtScheduleSession>): CourtScheduleSession =>
  ({ isDraft: true, ...overrides }) as CourtScheduleSession;

@Component({
  template: `<div [ineligibleSessionsValidator]="sessions" [validatorAction]="action"></div>`,
  imports: [IneligibleSessionsValidatorDirective]
})
class TestHostComponent {
  sessions: CourtScheduleSession[] = [
    session({ courtScheduleId: 'draft' }),
    session({ courtScheduleId: 'assigned', isDraft: false }),
    session({ courtScheduleId: 'wc-1', isWeekCommencing: true }),
    session({ courtScheduleId: 'wc-2', isWeekCommencing: true })
  ];
  action: string | null = BulkActionType.ASSIGN;
}

describe('IneligibleSessionsValidatorDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let directive: IneligibleSessionsValidatorDirective;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const el = fixture.debugElement.query(By.directive(IneligibleSessionsValidatorDirective));
    directive = el.injector.get(IneligibleSessionsValidatorDirective);
  });

  it('should create an instance', () => {
    expect(directive).toBeTruthy();
  });

  it('should return null when the action is not assign courtroom', () => {
    fixture.componentInstance.action = BulkActionType.REMOVE;
    fixture.detectChanges();

    expect(directive.validate(new FormControl(['assigned', 'wc-1']))).toBeNull();
    expect(directive.ineligibleError()).toBeNull();
  });

  it('should return null when nothing is selected', () => {
    expect(directive.validate(new FormControl([]))).toBeNull();
    expect(directive.ineligibleError()).toBeNull();
  });

  it('should return null when only draft sessions are selected', () => {
    expect(directive.validate(new FormControl(['draft']))).toBeNull();
    expect(directive.ineligibleError()).toBeNull();
  });

  it('should return ineligibleAssigned error when an assigned session is selected', () => {
    expect(directive.validate(new FormControl(['draft', 'assigned']))).toEqual({
      ineligibleAssigned: true
    });
    expect(directive.ineligibleError()).toEqual({
      rule: 'ineligibleAssigned',
      ids: ['assigned']
    });
  });

  it('should return ineligibleWeekCommencing error when a week commencing session is selected', () => {
    expect(directive.validate(new FormControl(['draft', 'wc-1', 'wc-2']))).toEqual({
      ineligibleWeekCommencing: true
    });
    expect(directive.ineligibleError()).toEqual({
      rule: 'ineligibleWeekCommencing',
      ids: ['wc-1', 'wc-2']
    });
  });

  describe('when the action is assign judiciary', () => {
    beforeEach(() => {
      fixture.componentInstance.action = BulkActionType.ASSIGN_JUDICIARY;
      fixture.detectChanges();
    });

    it('should return ineligibleWeekCommencingJudiciary error when a week commencing session is selected', () => {
      expect(directive.validate(new FormControl(['draft', 'wc-1', 'wc-2']))).toEqual({
        ineligibleWeekCommencingJudiciary: true
      });
      expect(directive.ineligibleError()).toEqual({
        rule: 'ineligibleWeekCommencingJudiciary',
        ids: ['wc-1', 'wc-2']
      });
    });

    it('should return null when draft and assigned sessions are selected', () => {
      expect(directive.validate(new FormControl(['draft', 'assigned']))).toBeNull();
      expect(directive.ineligibleError()).toBeNull();
    });
  });

  it('should return ineligibleWeekCommencing error first when both kinds are selected', () => {
    expect(directive.validate(new FormControl(['assigned', 'wc-1']))).toEqual({
      ineligibleWeekCommencing: true
    });
    expect(directive.ineligibleError()).toEqual({
      rule: 'ineligibleWeekCommencing',
      ids: ['wc-1']
    });
  });
});
