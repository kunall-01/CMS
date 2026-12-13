import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../constants/app_colors.dart';

/// Small helpers so controllers can show feedback without a BuildContext.
class Snackbars {
  Snackbars._();

  static void success(String message) => _show(message, AppColors.spruce, Icons.check_circle_rounded);

  static void error(String message) => _show(message, AppColors.blocked, Icons.error_rounded);

  static void _show(String message, Color color, IconData icon) {
    Get.closeAllSnackbars();
    Get.rawSnackbar(
      messageText: Text(message, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w500)),
      icon: Icon(icon, color: Colors.white),
      backgroundColor: color,
      borderRadius: 14,
      margin: const EdgeInsets.all(16),
      duration: const Duration(seconds: 3),
    );
  }
}
