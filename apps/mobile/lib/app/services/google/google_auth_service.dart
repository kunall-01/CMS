import 'package:google_sign_in/google_sign_in.dart';
import '../../utils/constants/app_config.dart';

/// Wraps the Google Sign-In plugin. Gives back a Google ID token, which the
/// backend (Better Auth) verifies and turns into a StandUp session.
class GoogleAuthService {
  bool _initialized = false;

  Future<void> _init() async {
    if (_initialized) return;
    await GoogleSignIn.instance.initialize(serverClientId: AppConfig.googleServerClientId);
    _initialized = true;
  }

  /// Returns the ID token, or null when the person closes the Google sheet.
  Future<String?> getIdToken() async {
    await _init();
    try {
      final account = await GoogleSignIn.instance.authenticate();
      return account.authentication.idToken;
    } on GoogleSignInException catch (e) {
      if (e.code == GoogleSignInExceptionCode.canceled) return null;
      rethrow;
    }
  }

  Future<void> signOut() async {
    if (!_initialized) return;
    await GoogleSignIn.instance.signOut();
  }
}
