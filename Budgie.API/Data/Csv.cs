using Microsoft.VisualBasic.FileIO;

namespace Budgie.API.Data;

public static class Csv
{
    /// <summary>The rows below the heading. Each must have at least this many columns.</summary>
    public static IEnumerable<string[]> ReadRows(string path, int columns)
    {
        using var parser = new TextFieldParser(path) { HasFieldsEnclosedInQuotes = true };
        parser.SetDelimiters(",");
        parser.ReadFields();
        while (!parser.EndOfData)
        {
            var row = parser.ReadFields()!;
            if (row.Length < columns)
            {
                throw new InvalidDataException($"{Path.GetFileName(path)} has a row with too few columns.");
            }
            yield return row;
        }
    }
}
