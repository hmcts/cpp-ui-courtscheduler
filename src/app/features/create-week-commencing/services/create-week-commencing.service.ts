import { Injectable, inject } from '@angular/core';
import { CppHttp } from '@cpp/core';
import { Observable } from 'rxjs';
import { CreateWeekCommencingSessionsPayload } from '../model/create-week-commencing.model';

@Injectable({ providedIn: 'root' })
export class CreateWeekCommencingService {
  private api = inject(CppHttp);

  createWeekCommencingSessions(payload: CreateWeekCommencingSessionsPayload): Observable<unknown> {
    return this.api.command({
      url: '/listingcourtscheduler-api/rest/courtscheduler/session/weekCommencing',
      requestType: 'application/vnd.courtscheduler.create-week-commencing.sessions+json',
      body: payload
    });
  }
}
