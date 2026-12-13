import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../../../../../../utils/constants/app_colors.dart';
import '../../../../../../utils/constants/app_sizes.dart';
import '../../../../../../utils/validators/validators.dart';
import '../../../../../../utils/widgets/buttons/loading_button.dart';

/// Asks for the reason before a task is marked blocked (the server requires one).
class BlockedReasonBottomSheet extends StatefulWidget {
  const BlockedReasonBottomSheet({super.key});

  static Future<String?> show(BuildContext context) {
    return showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      backgroundColor: Colors.white,
      builder: (_) => const BlockedReasonBottomSheet(),
    );
  }

  @override
  State<BlockedReasonBottomSheet> createState() => _BlockedReasonBottomSheetState();
}

class _BlockedReasonBottomSheetState extends State<BlockedReasonBottomSheet> {
  final _formKey = GlobalKey<FormState>();
  final _reason = TextEditingController();

  @override
  void dispose() {
    _reason.dispose();
    super.dispose();
  }

  void _submit() {
    if (_formKey.currentState?.validate() ?? false) {
      Navigator.of(context).pop(_reason.text.trim());
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.fromLTRB(
        AppSizes.lg,
        0,
        AppSizes.lg,
        MediaQuery.of(context).viewInsets.bottom + AppSizes.lg,
      ),
      child: Form(
        key: _formKey,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('blocked_title'.tr, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
            const SizedBox(height: AppSizes.md),
            TextFormField(
              controller: _reason,
              autofocus: true,
              maxLength: 500,
              minLines: 2,
              maxLines: 4,
              decoration: InputDecoration(hintText: 'blocked_hint'.tr),
              validator: Validators.required('blocked_required'),
            ),
            const SizedBox(height: AppSizes.sm),
            LoadingButton(
              label: 'mark_blocked'.tr,
              icon: Icons.block_rounded,
              backgroundColor: AppColors.blocked,
              onPressed: _submit,
            ),
          ],
        ),
      ),
    );
  }
}
