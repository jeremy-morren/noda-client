using System.Globalization;
using System.Runtime.InteropServices;

namespace NodaJs.Tools.Common;

/// <summary>
/// Month names from the app-local ICU's C API, for any calendar and culture: .NET only gives a culture's own calendars.
/// Windows only, as is generating (tools/README.md).
/// </summary>
internal static partial class IcuCalendarData
{
    // Both carry IcuVersion's major version (Directory.Build.props).
    private const string Library = "icuin72";
    private const string Version = "_72";

    private const int PatternStyle = -2; // UDAT_PATTERN
    private const int MaxNameLength = 256;

    /// <summary>ICU's UDateFormatSymbolType. .NET's genitive names are ICU's format names, its others the standalone ones.</summary>
    public enum MonthNames
    {
        LongGenitive = 1,
        ShortGenitive = 2,
        Long = 10,
        Short = 11,
    }

    /// <param name="calendar">ICU's calendar keyword, such as "hebrew".</param>
    public static string[] GetMonthNames(CultureInfo culture, string calendar, MonthNames type)
    {
        var locale = (culture.Name == "" ? "root" : culture.Name.Replace('-', '_')) + "@calendar=" + calendar;
        var error = 0;
        var format = Open(PatternStyle, 0, locale, "UTC", -1, "y", 1, ref error);
        Check(error, locale);
        try
        {
            return [.. Enumerable.Range(0, CountSymbols(format, type)).Select(i => GetSymbol(format, type, i))];
        }
        finally
        {
            Close(format);
        }
    }

    private static string GetSymbol(IntPtr format, MonthNames type, int index)
    {
        var buffer = new char[MaxNameLength];
        var error = 0;
        var length = GetSymbols(format, type, index, buffer, buffer.Length, ref error);
        Check(error, $"{type} {index}");
        return new string(buffer, 0, length);
    }

    // Negative codes are warnings, such as a locale falling back to its parent.
    private static void Check(int error, string what)
    {
        if (error > 0)
            throw new InvalidOperationException($"ICU error {error}: {what}");
    }

    [LibraryImport(Library, EntryPoint = "udat_open" + Version)]
    private static partial IntPtr Open(int timeStyle, int dateStyle, [MarshalAs(UnmanagedType.LPUTF8Str)] string locale,
        [MarshalAs(UnmanagedType.LPWStr)] string timeZone, int timeZoneLength,
        [MarshalAs(UnmanagedType.LPWStr)] string pattern, int patternLength, ref int error);

    [LibraryImport(Library, EntryPoint = "udat_close" + Version)]
    private static partial void Close(IntPtr format);

    [LibraryImport(Library, EntryPoint = "udat_countSymbols" + Version)]
    private static partial int CountSymbols(IntPtr format, MonthNames type);

    [LibraryImport(Library, EntryPoint = "udat_getSymbols" + Version, StringMarshalling = StringMarshalling.Utf16)]
    private static partial int GetSymbols(IntPtr format, MonthNames type, int index, [Out] char[] result, int length, ref int error);
}
