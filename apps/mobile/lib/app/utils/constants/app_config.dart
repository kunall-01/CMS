import 'package:flutter_dotenv/flutter_dotenv.dart';

/// Values that change per environment. They come from `.env` (see `.env.example`).
class AppConfig {
  AppConfig._();

  static String get apiBaseUrl => dotenv.env['API_BASE_URL'] ?? 'http://10.0.2.2:4000';

  static String get googleServerClientId => dotenv.env['GOOGLE_SERVER_CLIENT_ID'] ?? '';

  static bool get googleEnabled => googleServerClientId.isNotEmpty;

  /// Better Auth checks the Origin header on sign-in. The backend lists this
  /// value in TRUSTED_ORIGINS, so the app sends it with every request.
  static const String appOrigin = 'standup://app';
}
