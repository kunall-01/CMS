import 'package:get/get.dart';
import '../data/repositories/auth/auth_repository.dart';
import '../data/services/standup_api/standup_api_service.dart';
import '../features/auth/controllers/auth_controller.dart';
import '../services/google/google_auth_service.dart';
import '../utils/storage/secure_storage.dart';

/// Things that must exist before the first frame. All permanent.
class InitialBinding extends Bindings {
  @override
  void dependencies() {
    Get.put(SecureStorage(), permanent: true);
    Get.put(StandupApiService(Get.find()), permanent: true);
    Get.put(GoogleAuthService(), permanent: true);
    Get.put(AuthRepository(Get.find(), Get.find()), permanent: true);
    Get.put(AuthController(Get.find(), Get.find(), Get.find()), permanent: true);
  }
}
