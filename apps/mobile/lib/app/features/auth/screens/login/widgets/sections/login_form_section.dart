import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../../../../../../utils/constants/app_colors.dart';
import '../../../../../../utils/constants/app_sizes.dart';
import '../../../../../../utils/validators/validators.dart';
import '../../../../../../utils/widgets/buttons/loading_button.dart';
import '../../../../controllers/login_controller.dart';
import '../google_button_widget.dart';

class LoginFormSection extends StatelessWidget {
  const LoginFormSection({super.key, required this.controller});

  final LoginController controller;

  @override
  Widget build(BuildContext context) {
    return Form(
      key: controller.formKey,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('login_title'.tr, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
          const SizedBox(height: AppSizes.xs),
          Text('login_invite_note'.tr, style: const TextStyle(color: AppColors.muted, height: 1.4)),
          const SizedBox(height: AppSizes.lg),
          if (controller.googleEnabled) ...[
            Obx(() => GoogleButtonWidget(
                  isLoading: controller.isGoogleLoading.value,
                  onPressed: controller.signInWithGoogle,
                )),
            const SizedBox(height: AppSizes.md),
            Row(
              children: [
                const Expanded(child: Divider()),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: AppSizes.sm),
                  child: Text('or'.tr, style: const TextStyle(color: AppColors.muted)),
                ),
                const Expanded(child: Divider()),
              ],
            ),
            const SizedBox(height: AppSizes.md),
          ],
          TextFormField(
            controller: controller.emailController,
            keyboardType: TextInputType.emailAddress,
            autofillHints: const [AutofillHints.email],
            textInputAction: TextInputAction.next,
            decoration: InputDecoration(labelText: 'email'.tr),
            validator: Validators.email,
          ),
          const SizedBox(height: AppSizes.md),
          Obx(() => TextFormField(
                controller: controller.passwordController,
                obscureText: controller.obscurePassword.value,
                autofillHints: const [AutofillHints.password],
                textInputAction: TextInputAction.done,
                onFieldSubmitted: (_) => controller.signInWithEmail(),
                decoration: InputDecoration(
                  labelText: 'password'.tr,
                  suffixIcon: IconButton(
                    onPressed: controller.togglePassword,
                    icon: Icon(controller.obscurePassword.value
                        ? Icons.visibility_outlined
                        : Icons.visibility_off_outlined),
                  ),
                ),
                validator: Validators.password,
              )),
          const SizedBox(height: AppSizes.lg),
          Obx(() => LoadingButton(
                label: 'sign_in'.tr,
                isLoading: controller.isLoading.value,
                onPressed: controller.signInWithEmail,
              )),
        ],
      ),
    );
  }
}
