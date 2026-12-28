// noda-js: new code. NodaTime formats every calendar's months with the culture's Gregorian names.

import type { NodaFormatInfo, YearMonthDayCalculator } from "../internal.ts";

/**
 * A {@link YearMonthDayCalculator} whose months have names of their own. Only formatting uses them, not parsing.
 * @internal
 */
export interface ICalendarCustomMonthNames {
  /**
   * The month's name, or the name of the period the day is in (Ayyám-i-Há); `day` is null for a whole month, and
   * `genitive` is for a name beside a day (as {@link NodaFormatInfo.LongMonthGenitiveNames}).
   */
  GetMonthName(year: number, month: number, day: number | null, formatInfo: NodaFormatInfo, abbreviated: boolean, genitive: boolean): string;
  /** The day number to write with {@link GetMonthName}'s name. */
  GetDayOfNamedMonth(year: number, month: number, day: number): number;
}

/** An entry of the generated `*MonthNames`; genitive names only where they differ. @internal */
export interface CulturalMonthNames {
  readonly Cultures: readonly string[];
  readonly LongNames: readonly string[];
  readonly ShortNames: readonly string[];
  readonly LongGenitiveNames?: readonly string[];
  readonly ShortGenitiveNames?: readonly string[];
}

/** The culture's name, or the invariant culture's (the first entry's) if it isn't listed. @internal */
export function GetCulturalMonthName(
  allNames: readonly CulturalMonthNames[], index: number, formatInfo: NodaFormatInfo, abbreviated: boolean, genitive: boolean,
): string {
  const names = allNames.find((n) => n.Cultures.indexOf(formatInfo.CultureInfo.Name) >= 0) ?? allNames[0]!;
  const list = abbreviated ? names.ShortNames : names.LongNames;
  const genitiveList = abbreviated ? names.ShortGenitiveNames : names.LongGenitiveNames;
  return (genitive && genitiveList !== undefined ? genitiveList : list)[index]!;
}

/** C#'s `calculator is ICalendarCustomMonthNames`. @internal */
export function IsCalendarCustomMonthNames(calculator: object): calculator is ICalendarCustomMonthNames {
  return "GetMonthName" in calculator;
}
