import { OrganisationUnit, RotaBusinessType, RotaBusinessTypeCode } from '@cpp/reference-data';

export interface CourtAndBusinessTypeFormValues {
  courtCentre: OrganisationUnit;
  rotaBusinessTypeCode: RotaBusinessTypeCode;
}

export interface CourtAndBusinessTypeInitialValues {
  courtCentre: OrganisationUnit | null;
  rotaBusinessTypeCode: RotaBusinessTypeCode | null;
}

// Week commencing sessions only support duration based business types
export const isWeekCommencingBusinessType = (businessType: RotaBusinessType): boolean =>
  businessType.duration;

export interface WeekCommencingSessionDetails {
  startDate: string;
  endDate: string;
  capacityDays: number;
  isOverbookingAllowed: boolean;
}

export const MIN_CAPACITY_DAYS = 1;
export const MAX_CAPACITY_DAYS = 999;
export const MAX_DURATION_IN_YEARS = 3;

// Capacity is sent to the API in minutes, a court day being 6 hours
export const MINUTES_PER_DAY = 360;

export interface CreateWeekCommencingSessionsPayload {
  courtCentreId: string;
  businessType: RotaBusinessTypeCode;
  startDate: string;
  endDate: string;
  capacityInMinutes: number;
  isOverbookingAllowed: boolean;
}
