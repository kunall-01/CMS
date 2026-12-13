import 'package:flutter/material.dart';
import '../../../../../utils/constants/app_colors.dart';
import '../../../../../utils/constants/app_sizes.dart';

/// Placeholder cards that gently pulse while tasks load.
class TaskListSkeletonWidget extends StatefulWidget {
  const TaskListSkeletonWidget({super.key});

  @override
  State<TaskListSkeletonWidget> createState() => _TaskListSkeletonWidgetState();
}

class _TaskListSkeletonWidgetState extends State<TaskListSkeletonWidget> with SingleTickerProviderStateMixin {
  late final AnimationController _pulse = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 900),
  )..repeat(reverse: true);

  @override
  void dispose() {
    _pulse.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return FadeTransition(
      opacity: Tween(begin: 0.45, end: 1.0).animate(_pulse),
      child: Column(
        children: List.generate(
          4,
          (_) => Container(
            height: 112,
            margin: const EdgeInsets.only(bottom: AppSizes.sm + 4),
            decoration: BoxDecoration(
              color: AppColors.border.withValues(alpha: 0.6),
              borderRadius: BorderRadius.circular(AppSizes.radiusMd),
            ),
          ),
        ),
      ),
    );
  }
}
