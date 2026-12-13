import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../../../../../../data/models/task/task_model.dart';
import '../../../../../../data/models/task/task_status.dart';
import '../../../../../../utils/constants/app_colors.dart';
import '../../../../../../utils/constants/app_sizes.dart';

/// Lists only the moves the server allows for this task (e.g. To do can't jump to Done).
class StatusBottomSheet {
  StatusBottomSheet._();

  static Future<TaskStatus?> show(BuildContext context, TaskModel task) {
    return showModalBottomSheet<TaskStatus>(
      context: context,
      showDragHandle: true,
      backgroundColor: Colors.white,
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(AppSizes.lg, 0, AppSizes.lg, AppSizes.lg),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(task.title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
              const SizedBox(height: AppSizes.xs),
              Text('change_status'.tr, style: const TextStyle(color: AppColors.muted)),
              const SizedBox(height: AppSizes.md),
              if (task.allowedStatuses.isEmpty)
                Text('no_moves'.tr, style: const TextStyle(color: AppColors.muted))
              else
                ...task.allowedStatuses.map(
                  (status) => Padding(
                    padding: const EdgeInsets.only(bottom: AppSizes.sm),
                    child: ListTile(
                      onTap: () => Navigator.of(context).pop(status),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(AppSizes.radiusMd),
                        side: const BorderSide(color: AppColors.border),
                      ),
                      leading: CircleAvatar(
                        radius: 18,
                        backgroundColor: status.color.withValues(alpha: 0.12),
                        child: Icon(status.icon, color: status.color, size: 20),
                      ),
                      title: Text(status.label, style: const TextStyle(fontWeight: FontWeight.w600)),
                      trailing: const Icon(Icons.chevron_right_rounded, color: AppColors.muted),
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
