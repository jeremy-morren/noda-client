// noda_dart: new code. ICalendarCustomMonthNames: calendars format with their own month names (NodaTime's are Gregorian).

import 'package:noda_dart/cultures.dart';
import 'package:noda_dart/noda_dart.dart';
import 'package:test/test.dart';

String format(LocalDate date, [String pattern = 'd MMMM uuuu', NodaCultureInfo? culture]) =>
    LocalDatePattern.Create(pattern, culture ?? NodaCultureInfo.InvariantCulture).Format(date);

List<String> monthNames(CalendarSystem calendar, int year, [String pattern = 'MMMM']) => [
      for (int month = 1; month <= calendar.GetMonthsInYear(year); month++)
        format(LocalDate(year, month, 1, calendar), pattern)
    ];

const List<String> ordinaryYear = [
  'Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul', //
];
const List<String> leapYear = [
  'Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar I', 'Adar II', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul', //
];

void main() {
  final civil = CalendarSystem.HebrewCivil;
  final scriptural = CalendarSystem.HebrewScriptural;
  final badi = CalendarSystem.Badi;
  final invariant = NodaCultureInfo.InvariantCulture;

  group('Hebrew month names', () {
    for (var pattern in ['MMM', 'MMMM']) {
      test('$pattern, civil numbering', () {
        expect(monthNames(civil, 5783, pattern), ordinaryYear);
        expect(monthNames(civil, 5784, pattern), leapYear);
      });
    }

    test('scriptural numbering starts at Nisan', () {
      expect(monthNames(scriptural, 5783), [...ordinaryYear.skip(6), ...ordinaryYear.take(6)]);
      expect(monthNames(scriptural, 5784), [...leapYear.skip(7), ...leapYear.take(7)]);
    });

    test("the culture's names, or the invariant culture's", () {
      var date = LocalDate(5784, 7, 10, civil);
      for (var culture in [enAU, enGB, enUS]) {
        expect(format(date, 'd MMMM uuuu', culture), '10 Adar II 5784');
      }
      expect(format(date, 'd MMMM uuuu', frFR), '10 adar II 5784');
      expect(format(date, 'd MMMM uuuu', heIL), '10 אדר ב׳ 5784');
    });

    test('toString', () => expect(LocalDate(5784, 1, 1, civil).toString(), 'Saturday, 01 Tishri 5784'));
  });

  group('Badíʿ month names', () {
    test('all 19', () {
      expect(monthNames(badi, 180), [
        'Bahá', 'Jalál', 'Jamál', '‘Aẓamat', 'Núr', 'Raḥmat', 'Kalimát', 'Kamál', 'Asmá’', '‘Izzat', //
        'Mashíyyat', '‘Ilm', 'Qudrat', 'Qawl', 'Masá’il', 'Sharaf', 'Sulṭán', 'Mulk', '‘Alá’',
      ]);
    });

    test("Ayyám-i-Há's days count from 1 beside its name", () {
      expect(format(LocalDate(180, 18, 19, badi)), '19 Mulk 0180');
      var first = LocalDate(180, 18, 20, badi);
      expect(format(first), '1 Ayyám-i-Há 0180');
      expect(format(first, 'dd MMM uuuu'), '01 Ayyám-i-Há 0180');
      expect(format(first, 'MMMM d', enAU), 'Ayyám-i-Há 1');
    });

    test("numeric patterns keep NodaTime's numbers", () {
      var date = LocalDate(180, 18, 20, badi);
      expect(LocalDatePattern.Iso.Format(date), '0180-18-20');
      expect(format(date, 'dd'), '20');
      expect(format(date, 'd/M MMMM'), '20/18 Ayyám-i-Há');
    });
  });

  group("other calendars' month names", () {
    const islamic = [
      'Muharram', 'Safar', 'Rabiʻ I', 'Rabiʻ II', 'Jumada I', 'Jumada II', //
      'Rajab', 'Shaʻban', 'Ramadan', 'Shawwal', 'Dhuʻl-Qiʻdah', 'Dhuʻl-Hijjah',
    ];
    const coptic = [
      'Tout', 'Baba', 'Hator', 'Kiahk', 'Toba', 'Amshir', 'Baramhat', 'Baramouda', 'Bashans', 'Paona', 'Epep', 'Mesra', 'Nasie', //
    ];
    const persian = [
      'Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand', //
    ];

    test('Coptic', () => expect(monthNames(CalendarSystem.Coptic, 1740), coptic));
    test('Islamic', () => expect(monthNames(CalendarSystem.IslamicBcl, 1445), islamic));
    test('Um Al Qura', () => expect(monthNames(CalendarSystem.UmAlQura, 1445), islamic));
    test('Persian', () => expect(monthNames(CalendarSystem.PersianSimple, 1403), persian));

    test('the genitive beside a day', () {
      var date = LocalDate(1740, 1, 2, CalendarSystem.Coptic);
      expect(format(date, 'MMMM uuuu', fiFI), 'thoutkuu 1740');
      expect(format(date, 'd MMMM uuuu', fiFI), '2 thoutkuuta 1740');
    });

    test('abbreviated',
        () => expect(format(LocalDate(1445, 9, 1, CalendarSystem.UmAlQura), 'd MMM uuuu', enAU), '1 Ram. 1445'));
  });

  group('every type with a calendar', () {
    var date = LocalDate(180, 18, 21, badi);
    var dateTime = date.At(LocalTime.Midnight);

    test('formats the names', () {
      const expected = '2 Ayyám-i-Há';
      expect(LocalDateTimePattern.Create('d MMMM', invariant).Format(dateTime), expected);
      expect(
          OffsetDatePattern.Create('d MMMM', invariant, OffsetDatePattern.GeneralIso.TemplateValue)
              .Format(date.WithOffset(Offset.Zero)),
          expected);
      expect(
          OffsetDateTimePattern.Create('d MMMM', invariant, OffsetDateTimePattern.GeneralIso.TemplateValue)
              .Format(dateTime.WithOffset(Offset.Zero)),
          expected);
      expect(ZonedDateTimePattern.CreateWithInvariantCulture('d MMMM', null).Format(dateTime.InUtc()), expected);
    });

    test("YearMonth has the month's name, not Ayyám-i-Há", () {
      var pattern = YearMonthPattern.Create('MMMM uuuu', invariant);
      expect(pattern.Format(YearMonth(180, 18, badi)), 'Mulk 0180');
      expect(pattern.Format(YearMonth(5783, 6, civil)), 'Adar 5783');
    });
  });

  test('ISO, Julian, and parsing are as in NodaTime', () {
    expect(LocalDate(2024, 1, 2).toString(), 'Tuesday, 02 January 2024');
    expect(format(LocalDate(2024, 1, 2, CalendarSystem.Julian)), '2 January 2024');
    var hebrew = LocalDatePattern.CreateWithInvariantCulture('d MMMM uuuu').WithCalendar(civil);
    expect(hebrew.Parse('1 Tishri 5784').Success, isFalse);
    expect(hebrew.Parse('1 January 5784').Value, LocalDate(5784, 1, 1, civil));
  });
}
