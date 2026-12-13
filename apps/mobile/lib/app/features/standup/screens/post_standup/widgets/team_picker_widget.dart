import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../../../../../utils/constants/app_colors.dart';
import '../../../controllers/post_standup_controller.dart';

/// A row of chips, one per team. Only shown to people in more than one team.
class TeamPickerWidget extends StatelessWidget {
  const TeamPickerWidget({super.key, required this.controller});

  final PostStandupController controller;

  @override
  Widget build(BuildContext context) {
    return Obx(() {
      final selectedId = controller.selectedTeam.value?.id;
      return Wrap(
        spacing: 8,
        runSpacing: 8,
        children: controller.teams.map((team) {
          final selected = team.id == selectedId;
          return ChoiceChip(
            label: Text(team.name),
            selected: selected,
            onSelected: (_) => controller.selectTeam(team),
            selectedColor: AppColors.primary,
            backgroundColor: Colors.white,
            side: BorderSide(color: selected ? AppColors.primary : AppColors.border),
            labelStyle: TextStyle(
              color: selected ? Colors.white : AppColors.ink,
              fontWeight: FontWeight.w600,
            ),
            showCheckmark: false,
          );
        }).toList(),
      );
    });
  }
}
