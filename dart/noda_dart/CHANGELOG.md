# noda_dart Changelog
All notable changes to noda_dart are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), kept with
[keep-a-changelog](https://github.com/oscarotero/keep-a-changelog) (`node scripts/changelog/changelog.ts`): add changes
under Unreleased as they're merged; releasing turns it into the version's section.

## [Unreleased]
### Changed
- Coptic, Hebrew, Islamic, Um Al Qura, Persian and Badíʿ dates format with their calendar's month names (`Tout`,
  `Tishri`, `Muharram`, `Farvardin`, `Bahá`) instead of Gregorian ones. Numeric patterns and parsing are unchanged.

### Removed
- `package:noda_dart/windows.dart` (`WindowsIdDateTimeZoneProvider`, `GetCldrWindowsZones`), which NodaTime doesn't
  have. Map a Windows ID with `tzdbSource.WindowsMapping.PrimaryMapping`.

## [3.3.1] - 2026-11-10
### Added
- The first release of noda_dart: a line-for-line Dart port of NodaTime (main), feature-compatible with noda-js, for
  every platform Flutter and Dart run on.

[Unreleased]: https://github.com/jeremy-morren/noda-client/compare/v3.3.1...HEAD
[3.3.1]: https://github.com/jeremy-morren/noda-client/releases/tag/v3.3.1
