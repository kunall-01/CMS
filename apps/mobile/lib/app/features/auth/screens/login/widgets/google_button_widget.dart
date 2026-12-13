import 'package:flutter/material.dart';
import 'package:get/get.dart';

const _googleBlue = Color(0xFF4285F4);

class GoogleButtonWidget extends StatelessWidget {
  const GoogleButtonWidget({super.key, required this.onPressed, this.isLoading = false});

  final VoidCallback onPressed;
  final bool isLoading;

  @override
  Widget build(BuildContext context) {
    return OutlinedButton(
      onPressed: isLoading ? null : onPressed,
      style: OutlinedButton.styleFrom(backgroundColor: Colors.white),
      child: isLoading
          ? const SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2.4))
          : Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Text('G',
                    style: TextStyle(color: _googleBlue, fontSize: 20, fontWeight: FontWeight.w800)),
                const SizedBox(width: 10),
                Text('sign_in_google'.tr),
              ],
            ),
    );
  }
}
