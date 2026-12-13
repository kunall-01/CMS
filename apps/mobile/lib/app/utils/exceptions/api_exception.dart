import 'package:dio/dio.dart';
import 'package:get/get.dart';

/// The one error type the app shows to people.
/// The backend always answers errors as `{ "error": { "code", "message", "requestId" } }`.
class ApiException implements Exception {
  ApiException(this.message, {this.code, this.statusCode});

  final String message;
  final String? code;
  final int? statusCode;

  bool get isUnauthorized => statusCode == 401;

  factory ApiException.fromDio(DioException e) {
    final response = e.response;
    if (response == null) {
      return ApiException('error_network'.tr);
    }
    final data = response.data;
    if (data is Map && data['error'] is Map) {
      final error = data['error'] as Map;
      return ApiException(
        (error['message'] ?? 'error_generic'.tr).toString(),
        code: error['code']?.toString(),
        statusCode: response.statusCode,
      );
    }
    // Better Auth answers with { message, code }
    if (data is Map && data['message'] != null) {
      return ApiException(
        data['message'].toString(),
        code: data['code']?.toString(),
        statusCode: response.statusCode,
      );
    }
    return ApiException('error_generic'.tr, statusCode: response.statusCode);
  }

  @override
  String toString() => message;
}
