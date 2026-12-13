import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../constants/app_constants.dart';

/// The only place that touches secure storage. Holds the session token.
class SecureStorage {
  SecureStorage({FlutterSecureStorage? storage}) : _storage = storage ?? const FlutterSecureStorage();

  final FlutterSecureStorage _storage;

  Future<String?> readToken() => _storage.read(key: AppConstants.tokenKey);

  Future<void> saveToken(String token) => _storage.write(key: AppConstants.tokenKey, value: token);

  Future<void> clearToken() => _storage.delete(key: AppConstants.tokenKey);
}
