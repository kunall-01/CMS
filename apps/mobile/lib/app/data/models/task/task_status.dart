import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../../../utils/constants/app_colors.dart';

/// The four task states. The server decides which moves are allowed;
/// the app only shows the moves it gets back in `allowedStatuses`.
enum TaskStatus {
  todo('todo', 'status_todo', AppColors.todo, Icons.radio_button_unchecked_rounded),
  inProgress('in_progress', 'status_in_progress', AppColors.inProgress, Icons.timelapse_rounded),
  blocked('blocked', 'status_blocked', AppColors.blocked, Icons.block_rounded),
  done('done', 'status_done', AppColors.done, Icons.check_circle_rounded);

  const TaskStatus(this.value, this.labelKey, this.color, this.icon);

  final String value;
  final String labelKey;
  final Color color;
  final IconData icon;

  String get label => labelKey.tr;

  static TaskStatus fromValue(String value) =>
      TaskStatus.values.firstWhere((s) => s.value == value, orElse: () => TaskStatus.todo);
}
