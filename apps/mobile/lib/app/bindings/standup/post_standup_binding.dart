import 'package:get/get.dart';
import '../../data/repositories/standup/standup_repository.dart';
import '../../data/repositories/team/team_repository.dart';
import '../../features/standup/controllers/post_standup_controller.dart';

class PostStandupBinding extends Bindings {
  @override
  void dependencies() {
    Get.lazyPut(() => StandupRepository(Get.find()));
    Get.lazyPut(() => TeamRepository(Get.find()));
    Get.lazyPut(() => PostStandupController(Get.find(), Get.find(), Get.find()));
  }
}
