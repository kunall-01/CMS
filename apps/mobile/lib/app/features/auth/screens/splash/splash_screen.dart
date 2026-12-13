import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../../../../utils/constants/app_colors.dart';
import '../../../../utils/theme/app_theme.dart';
import '../../widgets/sunrise_widget.dart';

/// Shown while the auth controller checks for a saved session.
class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.spruce,
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const SunriseWidget(size: 160),
            Container(height: 1, width: 200, color: Colors.white24),
            const SizedBox(height: 24),
            Text('app_name'.tr, style: AppTheme.display(32, color: Colors.white)),
          ],
        ),
      ),
    );
  }
}
