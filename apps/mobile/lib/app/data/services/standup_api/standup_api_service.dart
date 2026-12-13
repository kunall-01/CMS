import 'package:dio/dio.dart';
import '../../../utils/constants/app_config.dart';
import '../../../utils/exceptions/api_exception.dart';
import '../../../utils/storage/secure_storage.dart';

/// The REST client for the StandUp API gateway.
///
/// - Sends `Authorization: Bearer <token>` when signed in.
/// - Saves the new token from the `set-auth-token` header after sign-in.
/// - Turns every failure into an [ApiException].
class StandupApiService {
  StandupApiService(this._storage) {
    _dio = Dio(
      BaseOptions(
        baseUrl: AppConfig.apiBaseUrl,
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 15),
        headers: {'Origin': AppConfig.appOrigin},
      ),
    );
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await _storage.readToken();
          if (token != null) options.headers['Authorization'] = 'Bearer $token';
          handler.next(options);
        },
        onResponse: (response, handler) async {
          final newToken = response.headers.value('set-auth-token');
          if (newToken != null && newToken.isNotEmpty) await _storage.saveToken(newToken);
          handler.next(response);
        },
        onError: (error, handler) {
          if (error.response?.statusCode == 401) onUnauthorized?.call();
          handler.next(error);
        },
      ),
    );
  }

  final SecureStorage _storage;
  late final Dio _dio;

  /// Set by the auth controller: called when the session has expired.
  void Function()? onUnauthorized;

  Future<Map<String, dynamic>> get(String path, {Map<String, dynamic>? query}) =>
      _send(() => _dio.get(path, queryParameters: query));

  Future<Map<String, dynamic>> post(String path, {Object? body}) => _send(() => _dio.post(path, data: body ?? {}));

  Future<Map<String, dynamic>> patch(String path, {Object? body}) => _send(() => _dio.patch(path, data: body));

  Future<Map<String, dynamic>> _send(Future<Response<dynamic>> Function() call) async {
    try {
      final response = await call();
      final data = response.data;
      return data is Map<String, dynamic> ? data : <String, dynamic>{};
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }
}
