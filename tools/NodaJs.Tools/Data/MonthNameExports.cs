using System.Globalization;
using NodaJs.Tools.Common;

namespace NodaJs.Tools.Data;

/// <summary>The month names of the calendars that implement the ports' <c>ICalendarCustomMonthNames</c>; NodaTime has none.</summary>
internal static class MonthNameExports
{
    // Indexes in .NET's names: 13 months in civil order.
    private const int AdarI = 5;
    private const int AdarII = 6;

    // No translations: transliterated, as in NodaTime's docs.
    private static readonly string[] BadiMonthNames =
    [
        "Bahá", "Jalál", "Jamál", "‘Aẓamat", "Núr", "Raḥmat", "Kalimát", "Kamál", "Asmá’", "‘Izzat",
        "Mashíyyat", "‘Ilm", "Qudrat", "Qawl", "Masá’il", "Sharaf", "Sulṭán", "Mulk", "‘Alá’",
    ];

    private const string AyyamiHa = "Ayyám-i-Há";

    public static void Run(GeneratedFiles output)
    {
        Hebrew(output);
        Badi(output);
    }

    /// <summary>Both lists: the leap year's 13 months in civil order, then the ordinary year's Adar.</summary>
    private sealed record HebrewNames(IReadOnlyList<string> Long, IReadOnlyList<string> Short);

    private static void Hebrew(GeneratedFiles output)
    {
        // The invariant culture first: the ports use it for cultures not listed.
        var sets = CultureExports.ListedCultures().Prepend("")
            .Select(name => new { Name = name, Names = GetHebrewNames(CultureInfo.GetCultureInfo(name)) })
            .GroupBy(c => string.Join('|', c.Names.Long.Concat(c.Names.Short)))
            .Select(g => new { Cultures = g.Select(c => c.Name).ToList(), g.First().Names })
            .ToList();

        foreach (var port in LangTarget.All)
        {
            var writer = port.NewWriter();
            string Strings(IEnumerable<string> values) => writer.List(values.Select(writer.Str));
            writer.DocComment("The Hebrew calendar's month names by culture (\"\": invariant): the 13 months of a leap year in civil order, then an ordinary year's Adar.")
                .OpenBlock(writer switch
                {
                    TypescriptWriter => "export const HebrewMonthNames: readonly { readonly Cultures: readonly string[]; readonly LongNames: readonly string[]; readonly ShortNames: readonly string[] }[] = [",
                    DartWriter => "const List<({List<String> Cultures, List<String> LongNames, List<String> ShortNames})> HebrewMonthNames = [",
                    _ => writer.ThrowUnknown<string>(),
                });
            foreach (var set in sets)
            {
                writer.OpenObjectLine("")
                    .Property("Cultures", Strings(set.Cultures))
                    .Property("LongNames", Strings(set.Names.Long))
                    .Property("ShortNames", Strings(set.Names.Short))
                    .CloseObjectLine();
            }
            writer.CloseBlock("];");
            output.Write(port.Source("Calendars/HebrewMonthNames"), "calendars", writer,
                ["Source: ICU/CLDR via .NET (Unicode License; see NOTICE.txt)."]);
        }
    }

    private static HebrewNames GetHebrewNames(CultureInfo culture)
    {
        var data = DotNetCalendarData.Hebrew(culture);
        var (names, shortNames, leapNames) = (data.MonthNames, data.AbbreviatedMonthNames, data.LeapYearMonthNames);
        // The short names are ICU's: Adar I, then the ordinary year's Adar. .NET has no short Adar II.
        var shortLeapNames = shortNames.ToArray();
        shortLeapNames[AdarII] = leapNames[AdarII];
        return new HebrewNames(
            [.. leapNames, names[AdarI]],
            [.. shortLeapNames, shortNames[AdarII]]);
    }

    private static void Badi(GeneratedFiles output)
    {
        foreach (var port in LangTarget.All)
        {
            var writer = port.NewWriter();
            var (list, text) = writer switch
            {
                TypescriptWriter => ("export const BadiMonthNames: readonly string[] = [", "export const AyyamiHaName = "),
                DartWriter => ("const List<String> BadiMonthNames = [", "const String AyyamiHaName = "),
                _ => writer.ThrowUnknown<(string, string)>(),
            };
            writer.DocComment("The Badíʿ calendar's month names, transliterated.")
                .OpenBlock(list)
                .WriteLines(BadiMonthNames.Select(name => writer.Str(name) + ","))
                .CloseBlock("];", emptyLineAfter: true)
                .DocComment("The days between the 18th and 19th months.")
                .WriteLine(text + writer.Str(AyyamiHa) + ";");
            output.Write(port.Source("Calendars/BadiMonthNames"), "calendars", writer,
                ["Source: tools/NodaJs.Tools/Data/MonthNameExports.cs"]);
        }
    }
}
