import 'package:get/get.dart';
import 'strings_en.dart';

/// GetX translations. Add another language by adding a map here.
class AppTranslations extends Translations {
  @override
  Map<String, Map<String, String>> get keys => {
        'en_US': stringsEn,
      };
}
