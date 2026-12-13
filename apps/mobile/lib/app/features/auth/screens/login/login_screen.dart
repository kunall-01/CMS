import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../../../../utils/constants/app_colors.dart';
import '../../../../utils/constants/app_sizes.dart';
import '../../../../utils/theme/app_theme.dart';
import '../../controllers/login_controller.dart';
import '../../widgets/sunrise_widget.dart';
import 'widgets/sections/login_form_section.dart';

class LoginScreen extends GetView<LoginController> {
  const LoginScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.paper,
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // spruce header with the sunrise
            Container(
              color: AppColors.spruce,
              padding: EdgeInsets.only(
                top: MediaQuery.of(context).padding.top + AppSizes.lg,
                left: AppSizes.lg,
                right: AppSizes.lg,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('app_name'.tr, style: AppTheme.display(22, color: Colors.white)),
                  const SizedBox(height: AppSizes.lg),
                  const Center(child: SunriseWidget(size: 200)),
                  // the horizon
                  Container(height: 1, color: Colors.white24),
                  Padding(
                    padding: const EdgeInsets.only(top: AppSizes.md, bottom: AppSizes.xl),
                    child: Text('login_subtitle'.tr, style: AppTheme.display(30, color: Colors.white)),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(AppSizes.lg),
              child: LoginFormSection(controller: controller),
            ),
          ],
        ),
      ),
    );
  }
}
