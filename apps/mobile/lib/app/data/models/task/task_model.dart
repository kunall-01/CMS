import 'task_status.dart';

class TaskModel {
  const TaskModel({
    required this.id,
    required this.teamId,
    required this.teamName,
    required this.title,
    required this.description,
    required this.status,
    required this.priority,
    required this.allowedStatuses,
    this.blockedReason,
    this.dueDate,
  });

  final String id;
  final String teamId;
  final String teamName;
  final String title;
  final String description;
  final TaskStatus status;
  final String priority; // low | medium | high
  final String? blockedReason;
  final String? dueDate; // yyyy-mm-dd
  final List<TaskStatus> allowedStatuses;

  factory TaskModel.fromJson(Map<String, dynamic> json) => TaskModel(
        id: json['id'] as String,
        teamId: json['teamId'] as String,
        teamName: (json['teamName'] ?? '') as String,
        title: json['title'] as String,
        description: (json['description'] ?? '') as String,
        status: TaskStatus.fromValue(json['status'] as String),
        priority: (json['priority'] ?? 'medium') as String,
        blockedReason: json['blockedReason'] as String?,
        dueDate: json['dueDate'] as String?,
        allowedStatuses: ((json['allowedStatuses'] ?? const []) as List)
            .map((s) => TaskStatus.fromValue(s as String))
            .toList(),
      );

  TaskModel copyWith({TaskStatus? status, String? blockedReason}) => TaskModel(
        id: id,
        teamId: teamId,
        teamName: teamName,
        title: title,
        description: description,
        status: status ?? this.status,
        priority: priority,
        blockedReason: blockedReason,
        dueDate: dueDate,
        allowedStatuses: const [],
      );
}
