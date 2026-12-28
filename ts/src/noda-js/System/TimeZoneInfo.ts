// noda-js: port of System.TimeZoneInfo (the parts BclDateTimeZone uses) from dotnet/runtime (TimeZoneInfo.cs).
// Copyright (c) .NET Foundation and Contributors. Licensed under the MIT license (see NOTICE.txt).

import { NewArgumentException, NewArgumentOutOfRangeException, NewInvalidTimeZoneException } from "../internal.ts";
import type { SystemDateTimeZone } from "../internal.ts";
import { DateTime, TimeSpanTicks } from "./DateTime.ts";
import { TimeZoneInfoAdjustmentRule } from "./TimeZoneInfo.AdjustmentRule.ts";
import { TimeZoneInfoTransitionTime } from "./TimeZoneInfo.TransitionTime.ts";

const UtcId = "UTC";
const MaxOffset = 14 * TimeSpanTicks.PerHour;
const MinOffset = -14 * TimeSpanTicks.PerHour;

/** A time zone as .NET's `System.TimeZoneInfo` represents it (see {@link SystemDateTimeZone.OriginalZone}). */
export class TimeZoneInfo {
  /** @internal TimeZoneInfo.AdjustmentRule. */
  static readonly AdjustmentRule = TimeZoneInfoAdjustmentRule;
  /** @internal TimeZoneInfo.TransitionTime. */
  static readonly TransitionTime = TimeZoneInfoTransitionTime;

  private readonly _id: string;
  /** TimeSpan ticks. */
  private readonly _baseUtcOffset: number;
  private readonly _displayName: string | null;
  private readonly _standardDisplayName: string | null;
  private readonly _daylightDisplayName: string | null;
  private readonly _supportsDaylightSavingTime: boolean;
  private readonly _adjustmentRules: readonly TimeZoneInfoAdjustmentRule[] | null;
  private readonly _hasIanaId: boolean;
  /** @internal The zones created for this one's alternative (IANA) IDs. */
  _equivalentZones: TimeZoneInfo[] | null = null;

  private constructor(
    id: string,
    baseUtcOffset: number,
    displayName: string | null,
    standardDisplayName: string | null,
    daylightDisplayName: string | null,
    adjustmentRules: readonly TimeZoneInfoAdjustmentRule[] | null,
    disableDaylightSavingTime: boolean,
    hasIanaId = false,
  ) {
    const adjustmentRulesSupportDst = TimeZoneInfo.ValidateTimeZoneInfo(id, baseUtcOffset, adjustmentRules);

    this._id = id;
    this._baseUtcOffset = baseUtcOffset;
    this._displayName = displayName;
    this._standardDisplayName = standardDisplayName;
    this._daylightDisplayName = disableDaylightSavingTime ? null : daylightDisplayName;
    this._supportsDaylightSavingTime = adjustmentRulesSupportDst && !disableDaylightSavingTime;
    this._adjustmentRules = adjustmentRules;

    this._hasIanaId = hasIanaId || id.toUpperCase() === UtcId;
  }

  /** @internal The private constructor. */
  static NewIdBaseUtcOffsetDisplayNameStandardDisplayNameDaylightDisplayNameAdjustmentRulesDisableDaylightSavingTimeHasIanaId(
    id: string,
    baseUtcOffset: number,
    displayName: string | null,
    standardDisplayName: string | null,
    daylightDisplayName: string | null,
    adjustmentRules: readonly TimeZoneInfoAdjustmentRule[] | null,
    disableDaylightSavingTime: boolean,
    hasIanaId = false,
  ): TimeZoneInfo {
    return new TimeZoneInfo(id, baseUtcOffset, displayName, standardDisplayName, daylightDisplayName, adjustmentRules, disableDaylightSavingTime, hasIanaId);
  }

  /** The time zone's identifier: on Windows, the registry key name (e.g. "AUS Eastern Standard Time"). */
  get Id(): string {
    return this._id;
  }

  /** Whether {@link TimeZoneInfo.Id} is an IANA ID (e.g. a zone found by an IANA ID on Windows). */
  get HasIanaId(): boolean {
    return this._hasIanaId;
  }

  /** The display name, e.g. "(UTC+10:00) Canberra, Melbourne, Sydney". */
  get DisplayName(): string {
    return this._displayName ?? "";
  }

  /** The name of the zone's standard time, e.g. "AUS Eastern Standard Time". */
  get StandardName(): string {
    return this._standardDisplayName ?? "";
  }

  /** The name of the zone's daylight saving time, e.g. "AUS Eastern Summer Time". */
  get DaylightName(): string {
    return this._daylightDisplayName ?? "";
  }

  /** @internal The base UTC offset, as TimeSpan ticks. */
  get BaseUtcOffset(): number {
    return this._baseUtcOffset;
  }

  /** Whether the zone has any daylight saving time rules. */
  get SupportsDaylightSavingTime(): boolean {
    return this._supportsDaylightSavingTime;
  }

  /** @internal Returns a copy of the adjustment rules. */
  GetAdjustmentRules(): TimeZoneInfoAdjustmentRule[] {
    return this._adjustmentRules === null ? [] : this._adjustmentRules.slice();
  }

  /** @internal The rules themselves (for the Windows code, which shares them between zones as .NET does). */
  get AdjustmentRulesOrNull(): readonly TimeZoneInfoAdjustmentRule[] | null {
    return this._adjustmentRules;
  }

  /** Returns the {@link TimeZoneInfo.DisplayName}. */
  toString(): string {
    return this.DisplayName;
  }

  /** @internal TimeZoneInfo.CreateCustomTimeZone (a time zone with no daylight saving time). */
  static CreateCustomTimeZone(id: string, baseUtcOffset: number, displayName: string | null, standardDisplayName: string | null): TimeZoneInfo;
  /** @internal TimeZoneInfo.CreateCustomTimeZone. */
  static CreateCustomTimeZone(
    id: string,
    baseUtcOffset: number,
    displayName: string | null,
    standardDisplayName: string | null,
    daylightDisplayName: string | null,
    adjustmentRules: readonly TimeZoneInfoAdjustmentRule[] | null,
    disableDaylightSavingTime?: boolean,
  ): TimeZoneInfo;
  static CreateCustomTimeZone(
    id: string,
    baseUtcOffset: number,
    displayName: string | null,
    standardDisplayName: string | null,
    daylightDisplayName?: string | null,
    adjustmentRules?: readonly TimeZoneInfoAdjustmentRule[] | null,
    disableDaylightSavingTime = false,
  ): TimeZoneInfo {
    if (adjustmentRules === undefined) {
      // Not ported: hasIanaId from TryConvertIanaIdToWindowsId (it only affects HasIanaId).
      standardDisplayName ??= "";
      return new TimeZoneInfo(id, baseUtcOffset, displayName ?? "", standardDisplayName, standardDisplayName, null, false);
    }
    // Not ported: the copy of the rules (they're immutable here).
    return new TimeZoneInfo(id, baseUtcOffset, displayName ?? "", standardDisplayName ?? "", daylightDisplayName ?? "",
      adjustmentRules !== null && adjustmentRules.length > 0 ? adjustmentRules.slice() : null, disableDaylightSavingTime);
  }

  /**
   * Helper function that performs all of the validation checks for the
   * factory methods and deserialization callback.
   * @returns adjustmentRulesSupportDst
   */
  private static ValidateTimeZoneInfo(id: string, baseUtcOffset: number, adjustmentRules: readonly TimeZoneInfoAdjustmentRule[] | null): boolean {
    if (id === null || id === undefined || id.length === 0) {
      throw NewArgumentException("The value cannot be an empty string.", "id");
    }

    if (TimeZoneInfo.UtcOffsetOutOfRange(baseUtcOffset)) {
      throw NewArgumentOutOfRangeException("baseUtcOffset", undefined, "The TimeSpan parameter must be within plus or minus 14.0 hours.");
    }

    if (baseUtcOffset % TimeSpanTicks.PerMinute !== 0) {
      throw NewArgumentException("The TimeSpan parameter cannot be specified more precisely than whole minutes.", "baseUtcOffset");
    }

    let adjustmentRulesSupportDst = false;

    //
    // "adjustmentRules" can either be null or a valid array of AdjustmentRule objects.
    // A valid array is one that does not contain any null elements and all elements
    // are sorted in chronological order
    //

    if (adjustmentRules !== null && adjustmentRules.length !== 0) {
      adjustmentRulesSupportDst = true;
      let current: TimeZoneInfoAdjustmentRule | null = null;
      for (let i = 0; i < adjustmentRules.length; i++) {
        const prev = current;
        current = adjustmentRules[i]!;

        if (!TimeZoneInfo.IsValidAdjustmentRuleOffset(baseUtcOffset, current)) {
          throw NewInvalidTimeZoneException("The sum of the BaseUtcOffset and DaylightDelta properties must within plus or minus 14.0 hours.");
        }

        if (prev !== null && current.DateStart.CompareTo(prev.DateEnd) <= 0) {
          // verify the rules are in chronological order and the DateStart/DateEnd do not overlap
          throw NewInvalidTimeZoneException("The elements of the AdjustmentRule array must be in chronological order and must not overlap.");
        }
      }
    }
    return adjustmentRulesSupportDst;
  }

  /**
   * Helper function that validates the TimeSpan is within +/- 14.0 hours
   */
  private static UtcOffsetOutOfRange(offset: number): boolean {
    return offset < MinOffset || offset > MaxOffset;
  }

  private static GetUtcOffsetForRule(baseUtcOffset: number, adjustmentRule: TimeZoneInfoAdjustmentRule): number {
    return baseUtcOffset +
      adjustmentRule.BaseUtcOffsetDelta +
      (adjustmentRule.HasDaylightSaving ? adjustmentRule.DaylightDelta : 0);
  }

  /**
   * Helper function that performs adjustment rule validation
   */
  private static IsValidAdjustmentRuleOffset(baseUtcOffset: number, adjustmentRule: TimeZoneInfoAdjustmentRule): boolean {
    const utcOffset = TimeZoneInfo.GetUtcOffsetForRule(baseUtcOffset, adjustmentRule);
    return !TimeZoneInfo.UtcOffsetOutOfRange(utcOffset);
  }
}
