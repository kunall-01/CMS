import 'package:flutter/widgets.dart';
import 'package:get/get.dart';
import '../../../data/repositories/auth/auth_repository.dart';
import '../../../services/google/google_auth_service.dart';
import '../../../utils/constants/app_config.dart';
import '../../../utils/exceptions/api_exception.dart';
import '../../../utils/helper/snackbars.dart';
import 'auth_controller.dart';

class LoginController extends GetxController {
  LoginController(this._repository, this._google, this._auth);

  final AuthRepository _repository;
  final GoogleAuthService _google;
  final AuthController _auth;

  final formKey = GlobalKey<FormState>();
  final emailController = TextEditingController();
  final passwordController = TextEditingController();

  final isLoading = false.obs;
  final isGoogleLoading = false.obs;
  final obscurePassword = true.obs;

  bool get googleEnabled => AppConfig.googleEnabled;

  void togglePassword() => obscurePassword.toggle();

  Future<void> signInWithEmail() async {
    if (!(formKey.currentState?.validate() ?? false)) return;
    isLoading.value = true;
    try {
      final user = await _repository.signInWithEmail(
        emailController.text.trim(),
        passwordController.text,
      );
      _auth.signedIn(user);
    } on ApiException catch (e) {
      Snackbars.error(e.message);
    } finally {
      isLoading.value = false;
    }
  }

  Future<void> signInWithGoogle() async {
    isGoogleLoading.value = true;
    try {
      final idToken = await _google.getIdToken();
      if (idToken == null) {
        Snackbars.error('google_cancelled'.tr);
        return;
      }
      final user = await _repository.signInWithGoogle(idToken);
      _auth.signedIn(user);
    } on ApiException catch (e) {
      await _google.signOut();
      Snackbars.error(e.message);
    } catch (_) {
      Snackbars.error('error_generic'.tr);
    } finally {
      isGoogleLoading.value = false;
    }
  }

  @override
  void onClose() {
    emailController.dispose();
    passwordController.dispose();
    super.onClose();
  }
}
