import 'package:intl/intl.dart';

class DateFormatter {
  DateFormatter._();

  /// "Monday, 14 December"
  static String longDay(DateTime date) => DateFormat('EEEE, d MMMM').format(date);

  /// "2025-12-14" -> "14 Dec". Returns null when there is no date.
  static String? shortDate(String? isoDate) {
    if (isoDate == null || isoDate.isEmpty) return null;
    final parsed = DateTime.tryParse(isoDate);
    return parsed == null ? null : DateFormat('d MMM').format(parsed);
  }

  /// True when an ISO date (yyyy-mm-dd) is before today.
  static bool isOverdue(String? isoDate) {
    if (isoDate == null) return false;
    final parsed = DateTime.tryParse(isoDate);
    if (parsed == null) return false;
    final now = DateTime.now();
    return parsed.isBefore(DateTime(now.year, now.month, now.day));
  }

  /// Greeting for the time of day.
  static String greetingKey(DateTime now) {
    if (now.hour < 12) return 'greeting_morning';
    if (now.hour < 17) return 'greeting_afternoon';
    return 'greeting_evening';
  }
}
