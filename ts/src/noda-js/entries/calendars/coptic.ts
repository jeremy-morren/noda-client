// noda-js/calendars/coptic: the Coptic calendar system, which NodaTime has as CalendarSystem.Coptic. noda-js exports it
// here instead, under the same name, so that bundles only contain the calendars an app imports. Importing this module
// also registers it, so CalendarSystem.ForId and CalendarSystem.Ids include it.
// Ported from NodaTime 3.3.7: src/NodaTime/CalendarSystem.cs (that member, and its MiscellaneousCalendars initializer)
// Copyright 2010 The Noda Time Authors. All rights reserved.
// Use of this source code is governed by the Apache License 2.0,
// as found in the LICENSE.txt file.

import { CalendarOrdinal, CalendarSystem, CopticYearMonthDayCalculator, Era } from "../../internal.ts";

// C#: CalendarSystem's CopticName and CopticId.
const CopticName = "Coptic";
const CopticId = CopticName;

/**
 * Returns a Coptic calendar system, which defines every fourth year as
 * leap, much like the Julian calendar. The year is broken down into 12 months,
 * each 30 days in length. An extra period at the end of the year is either 5
 * or 6 days in length. In this implementation, it is considered a 13th month.
 *
 * Year 1 in the Coptic calendar began on August 29, 284 CE (Julian), thus
 * Coptic years do not begin at the same time as Julian years. This calendar
 * is not proleptic, as it does not allow dates before the first Coptic year.
 *
 * This implementation defines a day as midnight to midnight exactly as per
 * the ISO calendar. Some references indicate that a Coptic day starts at
 * sunset on the previous ISO day, but this has not been confirmed and is not
 * implemented.
 *
 * The same reference may be returned by several calls as the object is immutable and thread-safe.
 *
 * (C#: CalendarSystem.Coptic.)
 */
export const Coptic: CalendarSystem = CalendarSystem.NewOrdinalIdNameYearMonthDayCalculatorSingleEra(
  CalendarOrdinal.Coptic, CopticId, CopticName, CopticYearMonthDayCalculator.New(), Era.AnnoMartyrum);

CalendarSystem.RegisterCalendar(Coptic);
