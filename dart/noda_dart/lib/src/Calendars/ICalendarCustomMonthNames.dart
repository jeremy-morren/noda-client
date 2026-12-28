// noda_dart: new code. NodaTime formats every calendar's months with the culture's Gregorian names.

import 'package:meta/meta.dart';

import '../Globalization/NodaFormatInfo.dart';

/// A [YearMonthDayCalculator] whose months have names of their own. Only formatting uses them, not parsing.
@internal
abstract interface class ICalendarCustomMonthNames {
  /// The month's name, or the name of the period the day is in (Ayyám-i-Há); [day] is null for a whole month, and
  /// [genitive] is for a name beside a day (as [NodaFormatInfo.LongMonthGenitiveNames]).
  String GetMonthName(int year, int month, int? day, NodaFormatInfo formatInfo, bool abbreviated, bool genitive);

  /// The day number to write with [GetMonthName]'s name.
  int GetDayOfNamedMonth(int year, int month, int day);
}

/// An entry of the generated `*MonthNames`; genitive names only where they differ.
@internal
typedef CulturalMonthNames = ({
  List<String> Cultures,
  List<String> LongNames,
  List<String> ShortNames,
  List<String>? LongGenitiveNames,
  List<String>? ShortGenitiveNames
});

/// The culture's name, or the invariant culture's (the first entry's) if it isn't listed.
@internal
String GetCulturalMonthName(
    List<CulturalMonthNames> allNames, int index, NodaFormatInfo formatInfo, bool abbreviated, bool genitive) {
  var names =
      allNames.firstWhere((n) => n.Cultures.contains(formatInfo.CultureInfo.Name), orElse: () => allNames.first);
  var list = abbreviated ? names.ShortNames : names.LongNames;
  var genitiveList = abbreviated ? names.ShortGenitiveNames : names.LongGenitiveNames;
  return (genitive ? genitiveList ?? list : list)[index];
}
