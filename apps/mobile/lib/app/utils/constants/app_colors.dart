import 'package:flutter/material.dart';

/// The StandUp palette, shared with the CMS.
class AppColors {
  AppColors._();

  static const Color spruce = Color(0xFF0E3B36); // headers
  static const Color primary = Color(0xFF12584F);
  static const Color sunrise = Color(0xFFFFB547); // only for "now / live" moments
  static const Color sunriseSoft = Color(0xFFFFF1D9);
  static const Color paper = Color(0xFFF6F7FB);
  static const Color card = Colors.white;
  static const Color ink = Color(0xFF1B1F3B);
  static const Color muted = Color(0xFF6B7280);
  static const Color border = Color(0xFFE4E7EE);

  // task status
  static const Color todo = Color(0xFF8A94A6);
  static const Color inProgress = Color(0xFF2F6FED);
  static const Color blocked = Color(0xFFE5484D);
  static const Color done = Color(0xFF2BA471);
}
