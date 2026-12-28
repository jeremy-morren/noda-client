// ICalendarCustomMonthNames: calendars format with their own month names (NodaTime's are Gregorian).

import { describe, expect, it } from "vitest";
import {
  LocalDate, LocalDatePattern, LocalDateTimePattern, LocalTime, NodaCultureInfo, Offset, OffsetDatePattern, OffsetDateTimePattern,
  YearMonth, YearMonthPattern, ZonedDateTimePattern, CalendarSystem,
} from "../src/noda-js/index.ts";
import { Coptic } from "../src/noda-js/entries/calendars/coptic.ts";
import { Badi } from "../src/noda-js/entries/calendars/badi.ts";
import { HebrewCivil, HebrewScriptural } from "../src/noda-js/entries/calendars/hebrew.ts";
import { IslamicBcl } from "../src/noda-js/entries/calendars/islamic.ts";
import { PersianSimple } from "../src/noda-js/entries/calendars/persian.ts";
import { UmAlQura } from "../src/noda-js/entries/calendars/umalqura.ts";
import { enAU, enGB, enUS, fiFI, frFR, heIL } from "../src/noda-js/Cultures/index.generated.ts";

function format(date: LocalDate, pattern = "d MMMM uuuu", culture: NodaCultureInfo = NodaCultureInfo.InvariantCulture): string {
  return LocalDatePattern.Create(pattern, culture).Format(date);
}

function monthNames(calendar: CalendarSystem, year: number, pattern = "MMMM"): string[] {
  return Array.from({ length: calendar.GetMonthsInYear(year) }, (_, i) => format(new LocalDate(year, i + 1, 1, calendar), pattern));
}

const ordinaryYear = ["Tishri", "Heshvan", "Kislev", "Tevet", "Shevat", "Adar", "Nisan", "Iyar", "Sivan", "Tamuz", "Av", "Elul"];
const leapYear = ["Tishri", "Heshvan", "Kislev", "Tevet", "Shevat", "Adar I", "Adar II", "Nisan", "Iyar", "Sivan", "Tamuz", "Av", "Elul"];

describe("Hebrew month names", () => {
  it.each(["MMM", "MMMM"])("%s, civil numbering", pattern => {
    expect(monthNames(HebrewCivil, 5783, pattern)).toEqual(ordinaryYear);
    expect(monthNames(HebrewCivil, 5784, pattern)).toEqual(leapYear);
  });

  it("scriptural numbering starts at Nisan", () => {
    expect(monthNames(HebrewScriptural, 5783)).toEqual([...ordinaryYear.slice(6), ...ordinaryYear.slice(0, 6)]);
    expect(monthNames(HebrewScriptural, 5784)).toEqual([...leapYear.slice(7), ...leapYear.slice(0, 7)]);
  });

  it("the culture's names, or the invariant culture's", () => {
    const date = new LocalDate(5784, 7, 10, HebrewCivil);
    for (const culture of [enAU, enGB, enUS]) {
      expect(format(date, "d MMMM uuuu", culture)).toBe("10 Adar II 5784");
    }
    expect(format(date, "d MMMM uuuu", frFR)).toBe("10 adar II 5784");
    expect(format(date, "d MMMM uuuu", heIL)).toBe("10 אדר ב׳ 5784");
  });

  it("toString", () => {
    expect(new LocalDate(5784, 1, 1, HebrewCivil).toString()).toBe("Saturday, 01 Tishri 5784");
  });
});

describe("Badíʿ month names", () => {
  it("all 19", () => {
    expect(monthNames(Badi, 180)).toEqual([
      "Bahá", "Jalál", "Jamál", "‘Aẓamat", "Núr", "Raḥmat", "Kalimát", "Kamál", "Asmá’", "‘Izzat",
      "Mashíyyat", "‘Ilm", "Qudrat", "Qawl", "Masá’il", "Sharaf", "Sulṭán", "Mulk", "‘Alá’",
    ]);
  });

  it("Ayyám-i-Há's days count from 1 beside its name", () => {
    const [last, first] = [new LocalDate(180, 18, 19, Badi), new LocalDate(180, 18, 20, Badi)];
    expect(format(last)).toBe("19 Mulk 0180");
    expect(format(first)).toBe("1 Ayyám-i-Há 0180");
    expect(format(first, "dd MMM uuuu")).toBe("01 Ayyám-i-Há 0180");
    expect(format(first, "MMMM d", enAU)).toBe("Ayyám-i-Há 1");
  });

  it("numeric patterns keep NodaTime's numbers", () => {
    const date = new LocalDate(180, 18, 20, Badi);
    expect(LocalDatePattern.Iso.Format(date)).toBe("0180-18-20");
    expect(format(date, "dd")).toBe("20");
    expect(format(date, "d/M MMMM")).toBe("20/18 Ayyám-i-Há");
  });
});

describe("other calendars' month names", () => {
  const islamic = [
    "Muharram", "Safar", "Rabiʻ I", "Rabiʻ II", "Jumada I", "Jumada II",
    "Rajab", "Shaʻban", "Ramadan", "Shawwal", "Dhuʻl-Qiʻdah", "Dhuʻl-Hijjah",
  ];

  it.each<[string, CalendarSystem, number, string[]]>([
    ["Coptic", Coptic, 1740, [
      "Tout", "Baba", "Hator", "Kiahk", "Toba", "Amshir", "Baramhat", "Baramouda", "Bashans", "Paona", "Epep", "Mesra", "Nasie",
    ]],
    ["Islamic", IslamicBcl, 1445, islamic],
    ["Um Al Qura", UmAlQura, 1445, islamic],
    ["Persian", PersianSimple, 1403, [
      "Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand",
    ]],
  ])("%s", (_name, calendar, year, names) => {
    expect(monthNames(calendar, year)).toEqual(names);
  });

  it("the genitive beside a day", () => {
    const date = new LocalDate(1740, 1, 2, Coptic);
    expect(format(date, "MMMM uuuu", fiFI)).toBe("thoutkuu 1740");
    expect(format(date, "d MMMM uuuu", fiFI)).toBe("2 thoutkuuta 1740");
  });

  it("abbreviated", () => {
    expect(format(new LocalDate(1445, 9, 1, UmAlQura), "d MMM uuuu", enAU)).toBe("1 Ram. 1445");
  });
});

describe("every type with a calendar", () => {
  const date = new LocalDate(180, 18, 21, Badi);
  const dateTime = date.At(LocalTime.Midnight);
  const invariant = NodaCultureInfo.InvariantCulture;

  it("formats the names", () => {
    const expected = "2 Ayyám-i-Há";
    expect(LocalDateTimePattern.Create("d MMMM", invariant).Format(dateTime)).toBe(expected);
    expect(OffsetDatePattern.Create("d MMMM", invariant, OffsetDatePattern.GeneralIso.TemplateValue).Format(date.WithOffset(Offset.Zero))).toBe(expected);
    expect(OffsetDateTimePattern.Create("d MMMM", invariant, OffsetDateTimePattern.GeneralIso.TemplateValue).Format(dateTime.WithOffset(Offset.Zero))).toBe(expected);
    expect(ZonedDateTimePattern.CreateWithInvariantCulture("d MMMM", null).Format(dateTime.InUtc())).toBe(expected);
  });

  it("YearMonth has the month's name, not Ayyám-i-Há", () => {
    expect(YearMonthPattern.Create("MMMM uuuu", invariant).Format(new YearMonth(180, 18, Badi))).toBe("Mulk 0180");
    expect(YearMonthPattern.Create("MMMM uuuu", invariant).Format(new YearMonth(5783, 6, HebrewCivil))).toBe("Adar 5783");
  });
});

it("ISO, Julian, and parsing are as in NodaTime", () => {
  expect(new LocalDate(2024, 1, 2).toString()).toBe("Tuesday, 02 January 2024");
  expect(format(new LocalDate(2024, 1, 2, CalendarSystem.Julian))).toBe("2 January 2024");
  const hebrew = LocalDatePattern.CreateWithInvariantCulture("d MMMM uuuu").WithCalendar(HebrewCivil);
  expect(hebrew.Parse("1 Tishri 5784").Success).toBe(false);
  expect(hebrew.Parse("1 January 5784").Value).toEqual(new LocalDate(5784, 1, 1, HebrewCivil));
});
