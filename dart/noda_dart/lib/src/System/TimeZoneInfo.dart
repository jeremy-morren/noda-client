// noda_dart: port of the parts of dotnet/runtime's System/TimeZoneInfo.cs that BclDateTimeZone uses (the Windows
// statics are in TimeZoneInfo.Win32.dart).
// Copyright (c) .NET Foundation and Contributors. Licensed under the MIT license (see NOTICE.txt).

import 'package:meta/meta.dart';

import 'DateTime.dart';
import 'InvalidTimeZoneException.dart';
import 'TimeZoneInfo.AdjustmentRule.dart';

const String _UtcId = 'UTC';
const int _MaxOffset = 14 * TimeSpanTicks.PerHour;
const int _MinOffset = -14 * TimeSpanTicks.PerHour;

/// .NET's `System.TimeZoneInfo`: names, a base UTC offset and adjustment rules, read from Windows as .NET does.
final class TimeZoneInfo {
  // Dart has no nested types: TimeZoneInfoAdjustmentRule and TimeZoneInfoTransitionTime.

  final String _id;

  /// TimeSpan ticks.
  final int _baseUtcOffset;
  final String? _displayName;
  final String? _standardDisplayName;
  final String? _daylightDisplayName;
  final bool _supportsDaylightSavingTime;
  final List<TimeZoneInfoAdjustmentRule>? _adjustmentRules;
  final bool _hasIanaId;

  /// The zones created for this one's alternative (IANA) IDs (.NET's _equivalentZones, used by TimeZoneInfo.Win32.dart).
  @internal
  List<TimeZoneInfo>? equivalentZones;

  /// .NET's private TimeZoneInfo constructor.
  @internal
  factory TimeZoneInfo.NewIdBaseUtcOffsetDisplayNameStandardDisplayNameDaylightDisplayNameAdjustmentRulesDisableDaylightSavingTimeHasIanaId(
      String id,
      int baseUtcOffset,
      String? displayName,
      String? standardDisplayName,
      String? daylightDisplayName,
      List<TimeZoneInfoAdjustmentRule>? adjustmentRules,
      bool disableDaylightSavingTime,
      [bool hasIanaId = false]) {
    final adjustmentRulesSupportDst = _ValidateTimeZoneInfo(id, baseUtcOffset, adjustmentRules);
    return TimeZoneInfo._(id, baseUtcOffset, displayName, standardDisplayName, daylightDisplayName, adjustmentRules,
        disableDaylightSavingTime, hasIanaId, adjustmentRulesSupportDst);
  }

  TimeZoneInfo._(
      String id,
      int baseUtcOffset,
      String? displayName,
      String? standardDisplayName,
      String? daylightDisplayName,
      List<TimeZoneInfoAdjustmentRule>? adjustmentRules,
      bool disableDaylightSavingTime,
      bool hasIanaId,
      bool adjustmentRulesSupportDst)
      : _id = id,
        _baseUtcOffset = baseUtcOffset,
        _displayName = displayName,
        _standardDisplayName = standardDisplayName,
        _daylightDisplayName = disableDaylightSavingTime ? null : daylightDisplayName,
        _supportsDaylightSavingTime = adjustmentRulesSupportDst && !disableDaylightSavingTime,
        _adjustmentRules = adjustmentRules,
        _hasIanaId = hasIanaId || id.toUpperCase() == _UtcId;

  /// The time zone's identifier: on Windows, the registry key name (e.g. "AUS Eastern Standard Time").
  String get Id => _id;

  /// Whether [Id] is an IANA ID (e.g. a zone found by an IANA ID on Windows).
  bool get HasIanaId => _hasIanaId;

  /// The display name, e.g. "(UTC+10:00) Canberra, Melbourne, Sydney".
  String get DisplayName => _displayName ?? '';

  /// The name of the zone's standard time, e.g. "AUS Eastern Standard Time".
  String get StandardName => _standardDisplayName ?? '';

  /// The name of the zone's daylight saving time, e.g. "AUS Eastern Summer Time".
  String get DaylightName => _daylightDisplayName ?? '';

  /// The base UTC offset, as TimeSpan ticks.
  @internal
  int get BaseUtcOffset => _baseUtcOffset;

  /// Whether the zone has any daylight saving time rules.
  bool get SupportsDaylightSavingTime => _supportsDaylightSavingTime;

  /// Returns a copy of the adjustment rules.
  @internal
  List<TimeZoneInfoAdjustmentRule> GetAdjustmentRules() {
    return _adjustmentRules == null ? <TimeZoneInfoAdjustmentRule>[] : _adjustmentRules.toList();
  }

  /// The rules themselves (for the Windows code, which shares them between zones as .NET does).
  @internal
  List<TimeZoneInfoAdjustmentRule>? get AdjustmentRulesOrNull => _adjustmentRules;

  /// Returns the [DisplayName].
  @override
  String toString() => DisplayName;

  /// TimeZoneInfo.CreateCustomTimeZone: without [daylightDisplayName] and [adjustmentRules], a zone with no DST.
  @internal
  static TimeZoneInfo CreateCustomTimeZone(String id, int baseUtcOffset, String? displayName, String? standardDisplayName,
      [String? daylightDisplayName,
      List<TimeZoneInfoAdjustmentRule>? adjustmentRules,
      bool disableDaylightSavingTime = false]) {
    if (daylightDisplayName == null && adjustmentRules == null) {
      // Not ported: hasIanaId from TryConvertIanaIdToWindowsId (it only affects HasIanaId).
      standardDisplayName ??= '';
      return TimeZoneInfo
          .NewIdBaseUtcOffsetDisplayNameStandardDisplayNameDaylightDisplayNameAdjustmentRulesDisableDaylightSavingTimeHasIanaId(
              id, baseUtcOffset, displayName ?? '', standardDisplayName, standardDisplayName, null, false);
    }
    // Not ported: the copy of the rules (they're immutable here).
    return TimeZoneInfo
        .NewIdBaseUtcOffsetDisplayNameStandardDisplayNameDaylightDisplayNameAdjustmentRulesDisableDaylightSavingTimeHasIanaId(
            id,
            baseUtcOffset,
            displayName ?? '',
            standardDisplayName ?? '',
            daylightDisplayName ?? '',
            adjustmentRules != null && adjustmentRules.isNotEmpty ? adjustmentRules.toList() : null,
            disableDaylightSavingTime);
  }

  /// Helper function that performs all of the validation checks for the factory methods and deserialization callback.
  ///
  /// Returns adjustmentRulesSupportDst.
  static bool _ValidateTimeZoneInfo(String id, int baseUtcOffset, List<TimeZoneInfoAdjustmentRule>? adjustmentRules) {
    if (id.isEmpty) {
      throw ArgumentError('The value cannot be an empty string.', 'id');
    }

    if (_UtcOffsetOutOfRange(baseUtcOffset)) {
      throw RangeError.value(
          baseUtcOffset, 'baseUtcOffset', 'The TimeSpan parameter must be within plus or minus 14.0 hours.');
    }

    if (baseUtcOffset.remainder(TimeSpanTicks.PerMinute) != 0) {
      throw ArgumentError(
          'The TimeSpan parameter cannot be specified more precisely than whole minutes.', 'baseUtcOffset');
    }

    var adjustmentRulesSupportDst = false;

    //
    // "adjustmentRules" can either be null or a valid array of AdjustmentRule objects.
    // A valid array is one that does not contain any null elements and all elements
    // are sorted in chronological order
    //

    if (adjustmentRules != null && adjustmentRules.isNotEmpty) {
      adjustmentRulesSupportDst = true;
      TimeZoneInfoAdjustmentRule? current;
      for (var i = 0; i < adjustmentRules.length; i++) {
        final prev = current;
        current = adjustmentRules[i];

        if (!_IsValidAdjustmentRuleOffset(baseUtcOffset, current)) {
          throw InvalidTimeZoneException(
              'The sum of the BaseUtcOffset and DaylightDelta properties must within plus or minus 14.0 hours.');
        }

        if (prev != null && current.DateStart.CompareTo(prev.DateEnd) <= 0) {
          // verify the rules are in chronological order and the DateStart/DateEnd do not overlap
          throw InvalidTimeZoneException(
              'The elements of the AdjustmentRule array must be in chronological order and must not overlap.');
        }
      }
    }
    return adjustmentRulesSupportDst;
  }

  /// Helper function that validates the TimeSpan is within +/- 14.0 hours
  static bool _UtcOffsetOutOfRange(int offset) {
    return offset < _MinOffset || offset > _MaxOffset;
  }

  static int _GetUtcOffsetForRule(int baseUtcOffset, TimeZoneInfoAdjustmentRule adjustmentRule) {
    return baseUtcOffset +
        adjustmentRule.BaseUtcOffsetDelta +
        (adjustmentRule.HasDaylightSaving ? adjustmentRule.DaylightDelta : 0);
  }

  /// Helper function that performs adjustment rule validation
  static bool _IsValidAdjustmentRuleOffset(int baseUtcOffset, TimeZoneInfoAdjustmentRule adjustmentRule) {
    final utcOffset = _GetUtcOffsetForRule(baseUtcOffset, adjustmentRule);
    return !_UtcOffsetOutOfRange(utcOffset);
  }
}
