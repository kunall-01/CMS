import 'package:get/get.dart';
import '../../data/repositories/task/task_repository.dart';
import '../../features/tasks/controllers/today_tasks_controller.dart';

class TodayTasksBinding extends Bindings {
  @override
  void dependencies() {
    Get.lazyPut(() => TaskRepository(Get.find()));
    Get.lazyPut(() => TodayTasksController(Get.find(), Get.find()));
  }
}
