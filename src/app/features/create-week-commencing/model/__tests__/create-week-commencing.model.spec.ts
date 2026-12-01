import { RotaBusinessType } from '@cpp/reference-data';
import { isWeekCommencingBusinessType } from '../create-week-commencing.model';

describe('isWeekCommencingBusinessType', () => {
  it('should return true for duration based business types', () => {
    expect.assertions(1);
    expect(isWeekCommencingBusinessType({ duration: true } as RotaBusinessType)).toBe(true);
  });

  it('should return false for business types that are not duration based', () => {
    expect.assertions(1);
    expect(isWeekCommencingBusinessType({ duration: false } as RotaBusinessType)).toBe(false);
  });
});
