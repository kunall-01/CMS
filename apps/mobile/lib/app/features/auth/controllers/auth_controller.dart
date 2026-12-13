import 'package:get/get.dart';
import '../../../data/models/auth/user_model.dart';
import '../../../data/repositories/auth/auth_repository.dart';
import '../../../data/services/standup_api/standup_api_service.dart';
import '../../../routes/app_routes.dart';
import '../../../services/google/google_auth_service.dart';

/// App-wide session state. Registered once (permanent) in the initial binding.
class AuthController extends GetxController {
  AuthController(this._repository, this._api, this._google);

  final AuthRepository _repository;
  final StandupApiService _api;
  final GoogleAuthService _google;

  final Rxn<UserModel> user = Rxn<UserModel>();

  @override
  void onInit() {
    super.onInit();
    _api.onUnauthorized = _handleExpiredSession;
  }

  @override
  void onReady() {
    super.onReady();
    _restoreSession();
  }

  /// On start: if a token is saved and still valid, skip the login screen.
  Future<void> _restoreSession() async {
    if (await _repository.hasToken()) {
      try {
        user.value = await _repository.me();
        Get.offAllNamed(AppRoutes.todayTasks);
        return;
      } catch (_) {
        await _repository.clearLocalSession();
      }
    }
    Get.offAllNamed(AppRoutes.login);
  }

  void signedIn(UserModel signedInUser) {
    user.value = signedInUser;
    Get.offAllNamed(AppRoutes.todayTasks);
  }

  Future<void> signOut() async {
    try {
      await _repository.signOut();
      await _google.signOut();
    } catch (_) {
      // the local token is cleared either way
    }
    user.value = null;
    Get.offAllNamed(AppRoutes.login);
  }

  void _handleExpiredSession() {
    if (user.value == null) return; // a failed sign-in, not an expired session
    user.value = null;
    _repository.clearLocalSession();
    Get.offAllNamed(AppRoutes.login);
  }
}
