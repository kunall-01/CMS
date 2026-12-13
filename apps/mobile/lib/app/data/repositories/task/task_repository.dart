import '../../../utils/constants/api_endpoints.dart';
import '../../models/task/task_model.dart';
import '../../models/task/task_status.dart';
import '../../services/standup_api/standup_api_service.dart';

class TaskRepository {
  TaskRepository(this._api);

  final StandupApiService _api;

  /// My open tasks plus the ones I finished today, across all my teams.
  Future<List<TaskModel>> myTasks() async {
    final data = await _api.get(ApiEndpoints.myTasks);
    return (data['tasks'] as List).map((t) => TaskModel.fromJson(t as Map<String, dynamic>)).toList();
  }

  Future<TaskModel> changeStatus(String taskId, TaskStatus status, {String? blockedReason}) async {
    final data = await _api.patch(
      ApiEndpoints.taskStatus(taskId),
      body: {
        'status': status.value,
        if (blockedReason != null) 'blockedReason': blockedReason,
      },
    );
    return TaskModel.fromJson(data['task'] as Map<String, dynamic>);
  }
}
