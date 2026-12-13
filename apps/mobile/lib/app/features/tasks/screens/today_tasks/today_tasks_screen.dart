import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../../../../routes/app_routes.dart';
import '../../../../utils/constants/app_colors.dart';
import '../../../../utils/constants/app_sizes.dart';
import '../../../../utils/widgets/common/message_state_widget.dart';
import '../../controllers/today_tasks_controller.dart';
import 'widgets/sections/today_header_section.dart';
import 'widgets/task_card_widget.dart';
import 'widgets/task_list_skeleton_widget.dart';

class TodayTasksScreen extends GetView<TodayTasksController> {
  const TodayTasksScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: RefreshIndicator(
        color: AppColors.primary,
        onRefresh: controller.loadTasks,
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
            SliverToBoxAdapter(child: TodayHeaderSection(controller: controller)),
            SliverPadding(
              padding: const EdgeInsets.fromLTRB(AppSizes.md, AppSizes.lg, AppSizes.md, 120),
              sliver: Obx(() {
                if (controller.isLoading.value) {
                  return const SliverToBoxAdapter(child: TaskListSkeletonWidget());
                }
                final error = controller.errorMessage.value;
                if (error != null) {
                  return SliverToBoxAdapter(
                    child: MessageStateWidget(
                      icon: Icons.cloud_off_rounded,
                      iconColor: AppColors.blocked,
                      title: 'error_generic'.tr,
                      body: error,
                      actionLabel: 'retry'.tr,
                      onAction: controller.loadTasks,
                    ),
                  );
                }
                final tasks = controller.sortedTasks;
                if (tasks.isEmpty) {
                  return SliverToBoxAdapter(
                    child: MessageStateWidget(
                      icon: Icons.wb_sunny_outlined,
                      title: 'no_tasks_title'.tr,
                      body: 'no_tasks_body'.tr,
                    ),
                  );
                }
                return SliverList.separated(
                  itemCount: tasks.length,
                  separatorBuilder: (_, _) => const SizedBox(height: AppSizes.sm + 4),
                  itemBuilder: (_, i) => TaskCardWidget(
                    key: ValueKey(tasks[i].id),
                    task: tasks[i],
                    controller: controller,
                  ),
                );
              }),
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => Get.toNamed(AppRoutes.postStandup),
        backgroundColor: AppColors.sunrise,
        foregroundColor: AppColors.ink,
        icon: const Icon(Icons.record_voice_over_rounded),
        label: Text('post_standup'.tr, style: const TextStyle(fontWeight: FontWeight.w700)),
      ),
    );
  }
}
