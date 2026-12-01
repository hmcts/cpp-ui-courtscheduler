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
