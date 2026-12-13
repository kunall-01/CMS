import '../../../utils/constants/api_endpoints.dart';
import '../../../utils/storage/secure_storage.dart';
import '../../models/auth/user_model.dart';
import '../../services/standup_api/standup_api_service.dart';

/// Sign-in, sign-out and "who am I". The token itself is saved by the API service.
class AuthRepository {
  AuthRepository(this._api, this._storage);

  final StandupApiService _api;
  final SecureStorage _storage;

  Future<bool> hasToken() async => (await _storage.readToken()) != null;

  Future<UserModel> signInWithEmail(String email, String password) async {
    final data = await _api.post(ApiEndpoints.signInEmail, body: {'email': email, 'password': password});
    return UserModel.fromJson(data['user'] as Map<String, dynamic>);
  }

  /// Exchanges a Google ID token for a StandUp session (invite-only on the server).
  Future<UserModel> signInWithGoogle(String idToken) async {
    await _api.post(ApiEndpoints.signInSocial, body: {
      'provider': 'google',
      'idToken': {'token': idToken},
    });
    return me();
  }

  Future<UserModel> me() async {
    final data = await _api.get(ApiEndpoints.me);
    return UserModel.fromJson(data['user'] as Map<String, dynamic>);
  }

  Future<void> signOut() async {
    try {
      await _api.post(ApiEndpoints.signOut);
    } finally {
      await _storage.clearToken();
    }
  }

  Future<void> clearLocalSession() => _storage.clearToken();
}
