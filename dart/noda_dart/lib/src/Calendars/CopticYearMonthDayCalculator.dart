// Ported from NodaTime 6e024dde: src/NodaTime/Calendars/CopticYearMonthDayCalculator.cs
// Copyright 2013 The Noda Time Authors. All rights reserved.
// Use of this source code is governed by the Apache License 2.0,
// as found in the LICENSE.txt file.

import 'package:meta/meta.dart';

import '../Globalization/NodaFormatInfo.dart';
import 'CopticMonthNames.generated.dart';
import 'FixedMonthYearMonthDayCalculator.dart';
import 'ICalendarCustomMonthNames.dart';

@internal
final class CopticYearMonthDayCalculator extends FixedMonthYearMonthDayCalculator implements ICalendarCustomMonthNames {
  CopticYearMonthDayCalculator.New() : super.NewMinYearMaxYearDaysAtStartOfYear1(1, 9715, -615558);

  @override
  int CalculateStartOfYearDays(int year) {
    // Unix epoch is 1970-01-01 Gregorian which is 1686-04-23 Coptic.
    // Calculate relative to the nearest leap year and account for the
    // difference later.

    int relativeYear = year - 1687;
    int leapYears;
    if (relativeYear <= 0) {
      // Add 3 before shifting right since /4 and >>2 behave differently
      // on negative numbers.
      // noda_dart: toSigned(32) after >>, as dart2js's >> gives an unsigned 32-bit result for a negative value.
      leapYears = ((relativeYear + 3) >> 2).toSigned(32);
    } else {
      leapYears = relativeYear >> 2;
      // For post 1687 an adjustment is needed as jan1st is before leap day
      if (!IsLeapYear(year)) {
        leapYears++;
      }
    }

    int ret = relativeYear * 365 + leapYears;

    // Adjust to account for difference between 1687-01-01 and 1686-04-23.
    return ret + (365 - 112);
  }

  // noda_dart: ICalendarCustomMonthNames.
  @override
  String GetMonthName(int year, int month, int? day, NodaFormatInfo formatInfo, bool abbreviated, bool genitive) =>
      GetCulturalMonthName(CopticMonthNames, month - 1, formatInfo, abbreviated, genitive);

  @override
  int GetDayOfNamedMonth(int year, int month, int day) => day;
}
