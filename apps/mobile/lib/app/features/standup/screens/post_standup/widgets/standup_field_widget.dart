import 'package:flutter/material.dart';
import '../../../../../utils/constants/app_colors.dart';
import '../../../../../utils/constants/app_sizes.dart';

/// One of the three stand-up questions, numbered in the order they are asked.
class StandupFieldWidget extends StatelessWidget {
  const StandupFieldWidget({
    super.key,
    required this.number,
    required this.label,
    required this.hint,
    required this.controller,
    this.validator,
    this.accent = AppColors.primary,
  });

  final int number;
  final String label;
  final String hint;
  final TextEditingController controller;
  final String? Function(String?)? validator;
  final Color accent;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSizes.lg),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CircleAvatar(
            radius: 14,
            backgroundColor: accent.withValues(alpha: 0.12),
            child: Text('$number', style: TextStyle(color: accent, fontWeight: FontWeight.w700, fontSize: 13)),
          ),
          const SizedBox(width: AppSizes.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Padding(
                  padding: const EdgeInsets.only(top: 4, bottom: AppSizes.sm),
                  child: Text(label, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15)),
                ),
                TextFormField(
                  controller: controller,
                  minLines: 2,
                  maxLines: 5,
                  maxLength: 2000,
                  textCapitalization: TextCapitalization.sentences,
                  decoration: InputDecoration(hintText: hint, counterText: ''),
                  validator: validator,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
