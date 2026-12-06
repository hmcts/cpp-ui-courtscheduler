import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CppHttp } from '@cpp/core';
import { RotaBusinessTypeCode } from '@cpp/reference-data';
import { CreateWeekCommencingService } from '../create-week-commencing.service';
import { CreateWeekCommencingSessionsPayload } from '../../model/create-week-commencing.model';

describe('CreateWeekCommencingService', () => {
  let service: CreateWeekCommencingService;
  let cppHttp: jest.Mocked<CppHttp>;

  beforeEach(() => {
    cppHttp = {
      command: jest.fn().mockReturnValue(of({}))
    } as unknown as jest.Mocked<CppHttp>;

    TestBed.configureTestingModule({
      providers: [CreateWeekCommencingService, { provide: CppHttp, useValue: cppHttp }],
      teardown: { destroyAfterEach: false }
    });

    service = TestBed.inject(CreateWeekCommencingService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call command for createWeekCommencingSessions', () => {
    expect.assertions(2);
    const payload: CreateWeekCommencingSessionsPayload = {
      courtCentreId: 'court-centre-1',
      businessType: '003' as RotaBusinessTypeCode,
      startDate: '2026-12-07',
      endDate: '2027-12-26',
      capacityInMinutes: 1800,
      isOverbookingAllowed: false
    };

    service.createWeekCommencingSessions(payload).subscribe();

    expect(cppHttp.command).toHaveBeenCalledWith({
      url: '/listingcourtscheduler-api/rest/courtscheduler/session/weekCommencing',
      requestType: 'application/vnd.courtscheduler.create-week-commencing.sessions+json',
      body: payload
    });
    expect(cppHttp.command).toHaveBeenCalledTimes(1);
  });
});
