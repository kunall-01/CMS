import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../../../../utils/constants/app_colors.dart';
import '../../../../utils/constants/app_sizes.dart';
import '../../../../utils/theme/app_theme.dart';
import '../../../../utils/validators/validators.dart';
import '../../../../utils/widgets/buttons/loading_button.dart';
import '../../../../utils/widgets/common/message_state_widget.dart';
import '../../controllers/post_standup_controller.dart';
import 'widgets/standup_field_widget.dart';
import 'widgets/team_picker_widget.dart';

class PostStandupScreen extends GetView<PostStandupController> {
  const PostStandupScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(icon: const Icon(Icons.close_rounded), onPressed: () => Get.back()),
        title: Text('standup_title'.tr, style: AppTheme.display(20)),
      ),
      body: Obx(() {
        if (controller.isLoading.value) {
          return const Center(child: CircularProgressIndicator());
        }
        final error = controller.errorMessage.value;
        if (error != null) {
          return Center(
            child: MessageStateWidget(
              icon: Icons.cloud_off_rounded,
              iconColor: AppColors.blocked,
              title: 'error_generic'.tr,
              body: error,
              actionLabel: 'retry'.tr,
              onAction: controller.loadTeams,
            ),
          );
        }
        if (controller.teams.isEmpty) {
          return Center(
            child: MessageStateWidget(
              icon: Icons.groups_outlined,
              title: 'standup_title'.tr,
              body: 'standup_no_team'.tr,
            ),
          );
        }
        return _StandupForm(controller: controller);
      }),
    );
  }
}

class _StandupForm extends StatelessWidget {
  const _StandupForm({required this.controller});

  final PostStandupController controller;

  @override
  Widget build(BuildContext context) {
    return Form(
      key: controller.formKey,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(AppSizes.lg, AppSizes.sm, AppSizes.lg, AppSizes.xl),
        children: [
          if (controller.teams.length > 1) ...[
            Text('standup_team'.tr, style: const TextStyle(fontWeight: FontWeight.w600)),
            const SizedBox(height: AppSizes.sm),
            TeamPickerWidget(controller: controller),
            const SizedBox(height: AppSizes.lg),
          ],
          Obx(() {
            final team = controller.selectedTeam.value;
            if (team != null && !team.canPostStandup) {
              return _Banner(text: 'standup_viewer'.tr, color: AppColors.muted);
            }
            if (controller.alreadyPosted.value) {
              return _Banner(text: 'standup_already'.tr, color: AppColors.primary);
            }
            return const SizedBox.shrink();
          }),
          Obx(() => AnimatedOpacity(
                duration: const Duration(milliseconds: 200),
                opacity: controller.isLoadingUpdate.value ? 0.4 : 1,
                child: Column(
                  children: [
                    StandupFieldWidget(
                      number: 1,
                      label: 'standup_yesterday'.tr,
                      hint: 'standup_yesterday_hint'.tr,
                      controller: controller.yesterdayController,
                    ),
                    StandupFieldWidget(
                      number: 2,
                      label: 'standup_today'.tr,
                      hint: 'standup_today_hint'.tr,
                      controller: controller.todayController,
                      validator: Validators.required('standup_today_required'),
                    ),
                    StandupFieldWidget(
                      number: 3,
                      label: 'standup_blockers'.tr,
                      hint: 'standup_blockers_hint'.tr,
                      controller: controller.blockersController,
                      accent: AppColors.blocked,
                    ),
                  ],
                ),
              )),
          const SizedBox(height: AppSizes.md),
          Obx(() {
            final team = controller.selectedTeam.value;
            return LoadingButton(
              label: controller.alreadyPosted.value ? 'standup_update'.tr : 'standup_submit'.tr,
              icon: Icons.send_rounded,
              isLoading: controller.isSubmitting.value,
              onPressed: (team?.canPostStandup ?? false) ? controller.submit : null,
            );
          }),
        ],
      ),
    );
  }
}

class _Banner extends StatelessWidget {
  const _Banner({required this.text, required this.color});

  final String text;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: AppSizes.lg),
      padding: const EdgeInsets.all(AppSizes.md),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(AppSizes.radiusMd),
      ),
      child: Row(
        children: [
          Icon(Icons.info_outline_rounded, color: color, size: 20),
          const SizedBox(width: AppSizes.sm),
          Expanded(child: Text(text, style: TextStyle(color: color, fontWeight: FontWeight.w500))),
        ],
      ),
    );
  }
}
