import 'package:get/get.dart';
import '../../../data/models/task/task_model.dart';
import '../../../data/models/task/task_status.dart';
import '../../../data/repositories/task/task_repository.dart';
import '../../../utils/exceptions/api_exception.dart';
import '../../../utils/helper/snackbars.dart';
import '../../auth/controllers/auth_controller.dart';

class TodayTasksController extends GetxController {
  TodayTasksController(this._repository, this._auth);

  final TaskRepository _repository;
  final AuthController _auth;

  final tasks = <TaskModel>[].obs;
  final isLoading = true.obs;
  final errorMessage = RxnString();
  final updatingIds = <String>{}.obs;

  String get firstName => _auth.user.value?.firstName ?? '';
  int get openCount => tasks.where((t) => t.status != TaskStatus.done).length;
  int get doneCount => tasks.where((t) => t.status == TaskStatus.done).length;

  /// Blocked first, then in progress, to do, and done last.
  List<TaskModel> get sortedTasks {
    const order = [TaskStatus.blocked, TaskStatus.inProgress, TaskStatus.todo, TaskStatus.done];
    final list = [...tasks];
    list.sort((a, b) => order.indexOf(a.status).compareTo(order.indexOf(b.status)));
    return list;
  }

  @override
  void onInit() {
    super.onInit();
    loadTasks();
  }

  Future<void> loadTasks() async {
    errorMessage.value = null;
    try {
      tasks.assignAll(await _repository.myTasks());
    } on ApiException catch (e) {
      errorMessage.value = e.message;
    } finally {
      isLoading.value = false;
    }
  }

  /// Moves a task. The card updates straight away and rolls back if the server says no.
  Future<void> changeStatus(TaskModel task, TaskStatus status, {String? blockedReason}) async {
    final index = tasks.indexWhere((t) => t.id == task.id);
    if (index == -1) return;

    tasks[index] = task.copyWith(status: status, blockedReason: blockedReason);
    updatingIds.add(task.id);
    try {
      final saved = await _repository.changeStatus(task.id, status, blockedReason: blockedReason);
      tasks[tasks.indexWhere((t) => t.id == task.id)] = saved;
      Snackbars.success('status_updated'.trParams({'status': status.label}));
    } on ApiException catch (e) {
      tasks[tasks.indexWhere((t) => t.id == task.id)] = task;
      Snackbars.error(e.message);
    } finally {
      updatingIds.remove(task.id);
    }
  }

  void signOut() => _auth.signOut();
}
