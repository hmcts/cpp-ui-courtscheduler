import { OrganisationUnit } from '@cpp/reference-data';
import { BannerMessage } from '../../../shared/model/banner-message';
import { ValidationError } from '@cpp/pdk';
import { JurisdictionType } from '../../../../app/shared/model/jurisdiction';
import { ExtendedJudicialMember } from '../../../shared';

export interface CourtScheduleSession {
  courtScheduleId?: string;
  active?: boolean;
  allDaySplit: boolean;
  businessType: string;
  businessDescription?: string;
  courtHouseId?: string;
  courtHouseName?: string;
  courtRoomId: string;
  courtRoomName?: string;
  courtRoomNumber?: number;
  courtSession?: string;
  createdOn?: string;
  listingProfileId?: string;
  maxDuration?: number;
  maxDurationForAfternoon?: number;
  maxDurationForMorning?: number;
  maxSlots?: number;
  minHearingTime?: string;
  maxHearingTime?: string;
  isOverbookingAllowed?: boolean;
  operationalUnit?: string;
  ouCode?: string;
  panel: string;
  sessionDate?: string;
  sessionStartTime?: string;
  sessionEndTime?: string;
  slotBased?: boolean;
  totalBooked?: number;
  totalBookedForMorning?: number;
  totalBookedForAfternoon?: number;
  updatedOn?: string;
  jurisdiction: JurisdictionType;
  isDraft?: boolean;
  isWeekCommencing?: boolean;
  courtroomAssignment?: string;
  judiciaries?: ExtendedJudicialMember[];
}

export type CourtScheduleSessionSortFieldsKeys = keyof Pick<
  CourtScheduleSession,
  'courtRoomName' | 'sessionDate' | 'panel' | 'courtSession' | 'isDraft'
>;

export interface CourtSchedule {
  courtRoomId: string;
  courtRoomName: string;
  sessions: CourtScheduleSession[];
}

export interface CourtScheduleByIdSession extends Omit<
  CourtScheduleSession,
  'isOverbookingAllowed' | 'isDraft'
> {
  overbookingAllowed?: boolean;
  draft?: boolean;
}

export interface ViewCourtSchedule {
  courtSchedules: CourtSchedule[];
  bannerMessage?: BannerMessage;
  searchValues?: SearchFormValues;
  sessionsToRemove?: CourtScheduleSession[];
  sessionsToAssign?: CourtScheduleSession[];
  errors?: ValidationError[];
  activeCourtroomsIndexes?: number[];
  jurisdiction?: JurisdictionType;
}

export interface SearchSchedulesPayload {
  courtCentreId: string;
  courtRoomId?: string;
  businessType?: string;
  sessionStartDate: string;
  sessionEndDate: string;
  isWeekCommencing?: boolean;
}

export interface SearchFormValues {
  courtCentre: OrganisationUnit;
  businessType: string;
  courtroomId: string;
  startDate: string;
  minEndDate: Date;
  endDate: string;
}

export interface EditSessionFormValues {
  courtRoomId: string;
  courtRoomName?: string;
  businessType: string;
  courtSession?: string;
  panel: string;
  sessionStartTime?: string;
  sessionEndTime?: string;
  isOverbookingAllowed?: boolean;
  maxSlots?: number;
  maxDuration?: number;
  maxDurationForMorning?: number;
  maxDurationForAfternoon?: number;
  courtroomAssignment?: string;
  isDraft?: boolean;
}

export interface EditWeekCommencingFormValues {
  businessType: string;
  capacityDays: number;
  isOverbookingAllowed: boolean;
}

export interface UpdateWeekCommencingSessionPayload {
  courtScheduleId: string;
  businessType: string;
  capacityInMinutes: number;
  isOverbookingAllowed: boolean;
}

export enum BulkActionType {
  REMOVE = 'remove',
  ASSIGN = 'assign',
  ASSIGN_JUDICIARY = 'assign-judiciary'
}

export interface BulkActionPayload {
  action: BulkActionType;
  sessions: CourtScheduleSession[];
}

export interface AssignCourtroomErrorGroup {
  sessions: CourtScheduleSession[];
  error: string;
}
