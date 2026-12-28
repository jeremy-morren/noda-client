using System.Globalization;
using NodaJs.Tools.Common;

namespace NodaJs.Tools.Data;

/// <summary>The month names of the calendars that implement the ports' <c>ICalendarCustomMonthNames</c>; NodaTime has none.</summary>
internal static class MonthNameExports
{
    // No translations: transliterated, as in NodaTime's docs.
    private static readonly string[] BadiMonthNames =
    [
        "Bahá", "Jalál", "Jamál", "‘Aẓamat", "Núr", "Raḥmat", "Kalimát", "Kamál", "Asmá’", "‘Izzat",
        "Mashíyyat", "‘Ilm", "Qudrat", "Qawl", "Masá’il", "Sharaf", "Sulṭán", "Mulk", "‘Alá’",
    ];

    private const string AyyamiHa = "Ayyám-i-Há";

    public static void Run(GeneratedFiles output)
    {
        FromIcu(output, "Hebrew", "hebrew", " In ICU's order: Tishri to Shevat, Adar I, Adar, Nisan to Elul, Adar II.");
        FromIcu(output, "Coptic", "coptic");
        FromIcu(output, "Islamic", "islamic");
        FromIcu(output, "Persian", "persian");
        Badi(output);
    }

    private static void FromIcu(GeneratedFiles output, string name, string icuCalendar, string remarks = "")
    {
        // The invariant culture first: the ports use it for cultures not listed.
        var sets = CultureExports.ListedCultures().Prepend("")
            .Select(culture => new { Culture = culture, Names = MonthNames.FromIcu(CultureInfo.GetCultureInfo(culture), icuCalendar) })
            .GroupBy(c => c.Names.Key)
            .Select(g => new { Cultures = g.Select(c => c.Culture).ToArray(), g.First().Names })
            .ToList();

        foreach (var port in LangTarget.All)
        {
            var writer = port.NewWriter();
            string Strings(IEnumerable<string> values) => writer.List(values.Select(writer.Str));
            writer.DocComment($"The {name} calendar's month names by culture (\"\": invariant).{remarks}")
                .OpenBlock(writer switch
                {
                    TypescriptWriter => $"export const {name}MonthNames: readonly {{ readonly Cultures: readonly string[]; readonly LongNames: readonly string[]; readonly ShortNames: readonly string[]; readonly LongGenitiveNames?: readonly string[]; readonly ShortGenitiveNames?: readonly string[] }}[] = [",
                    DartWriter => $"const List<({{List<String> Cultures, List<String> LongNames, List<String> ShortNames, List<String>? LongGenitiveNames, List<String>? ShortGenitiveNames}})> {name}MonthNames = [",
                    _ => writer.ThrowUnknown<string>(),
                });
            foreach (var set in sets)
            {
                var names = set.Names;
                writer.OpenObjectLine("")
                    .Property("Cultures", Strings(set.Cultures))
                    .Property("LongNames", Strings(names.Long))
                    .Property("ShortNames", Strings(names.Short));
                Genitive("LongGenitiveNames", names.LongGenitive, names.Long);
                Genitive("ShortGenitiveNames", names.ShortGenitive, names.Short);
                writer.CloseObjectLine();
            }
            writer.CloseBlock("];");
            output.Write(port.Source($"Calendars/{name}MonthNames"), "calendars", writer,
                ["Source: ICU/CLDR (Unicode License; see NOTICE.txt)."]);

            // Only where they differ; a Dart record needs every field.
            void Genitive(string property, string[] genitive, string[] others)
            {
                if (!genitive.SequenceEqual(others))
                    writer.Property(property, Strings(genitive));
                else if (writer is DartWriter)
                    writer.Property(property, "null");
            }
        }
    }

    private sealed record MonthNames(string[] Long, string[] Short, string[] LongGenitive, string[] ShortGenitive)
    {
        public string Key => string.Join('|', [.. Long, .. Short, .. LongGenitive, .. ShortGenitive]);

        public static MonthNames FromIcu(CultureInfo culture, string calendar)
        {
            string[] Get(IcuCalendarData.MonthNames type) => IcuCalendarData.GetMonthNames(culture, calendar, type);
            return new MonthNames(Get(IcuCalendarData.MonthNames.Long), Get(IcuCalendarData.MonthNames.Short),
                Get(IcuCalendarData.MonthNames.LongGenitive), Get(IcuCalendarData.MonthNames.ShortGenitive));
        }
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
