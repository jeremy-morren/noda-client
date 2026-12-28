// noda-js: new code. NodaTime formats every calendar's months with the culture's Gregorian names.

import type { NodaFormatInfo, YearMonthDayCalculator } from "../internal.ts";

/**
 * A {@link YearMonthDayCalculator} whose months have names of their own. Only formatting uses them, not parsing.
 * @internal
 */
export interface ICalendarCustomMonthNames {
  /** The month's name, or the name of the period the day is in (Ayyám-i-Há); `day` is null for a whole month. */
  GetMonthName(year: number, month: number, day: number | null, formatInfo: NodaFormatInfo, abbreviated: boolean): string;
  /** The day number to write with {@link GetMonthName}'s name. */
  GetDayOfNamedMonth(year: number, month: number, day: number): number;
}

/** C#'s `calculator is ICalendarCustomMonthNames`. @internal */
export function IsCalendarCustomMonthNames(calculator: object): calculator is ICalendarCustomMonthNames {
  return "GetMonthName" in calculator;
}
