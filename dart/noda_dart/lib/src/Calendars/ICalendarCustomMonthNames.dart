// noda_dart: new code. NodaTime formats every calendar's months with the culture's Gregorian names.

import 'package:meta/meta.dart';

import '../Globalization/NodaFormatInfo.dart';

/// A [YearMonthDayCalculator] whose months have names of their own. Only formatting uses them, not parsing.
@internal
abstract interface class ICalendarCustomMonthNames {
  /// The month's name, or the name of the period the day is in (Ayyám-i-Há); [day] is null for a whole month.
  String GetMonthName(int year, int month, int? day, NodaFormatInfo formatInfo, bool abbreviated);

  /// The day number to write with [GetMonthName]'s name.
  int GetDayOfNamedMonth(int year, int month, int day);
}
