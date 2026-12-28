using System.Globalization;
using System.Reflection;

namespace NodaJs.Tools.Common;

/// <summary>
/// .NET's internal <c>CalendarData</c>, which has every culture's names for every calendar; the public API only gives
/// a culture's own calendars. Throws if .NET renames a member.
/// </summary>
internal sealed class DotNetCalendarData
{
    private const BindingFlags Flags = BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic;

    // CalendarId.HEBREW
    private const int HebrewCalendarId = 8;

    private readonly object _data;

    private DotNetCalendarData(object data)
    {
        _data = data;
    }

    public static DotNetCalendarData Hebrew(CultureInfo culture)
    {
        var cultureData = Field(typeof(CultureInfo), "_cultureData").GetValue(culture)!;
        var getCalendar = cultureData.GetType().GetMethod("GetCalendar", Flags)
            ?? throw new MissingMethodException(cultureData.GetType().FullName, "GetCalendar");
        var id = Enum.ToObject(getCalendar.GetParameters()[0].ParameterType, HebrewCalendarId);
        return new DotNetCalendarData(getCalendar.Invoke(cultureData, [id])!);
    }

    public string[] MonthNames => Names("saMonthNames");

    public string[] AbbreviatedMonthNames => Names("saAbbrevMonthNames");

    public string[] LeapYearMonthNames => Names("saLeapYearMonthNames");

    private string[] Names(string field) => (string[]?) Field(_data.GetType(), field).GetValue(_data) ?? [];

    private static FieldInfo Field(Type type, string name) =>
        type.GetField(name, Flags) ?? throw new MissingFieldException(type.FullName, name);
}
