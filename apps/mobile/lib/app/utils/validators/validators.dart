import 'package:get/get.dart';

class Validators {
  Validators._();

  static String? email(String? value) {
    final v = value?.trim() ?? '';
    return GetUtils.isEmail(v) ? null : 'validation_email'.tr;
  }

  static String? password(String? value) {
    return (value == null || value.isEmpty) ? 'validation_password'.tr : null;
  }

  static String? Function(String?) required(String messageKey) {
    return (value) => (value == null || value.trim().isEmpty) ? messageKey.tr : null;
  }
}
