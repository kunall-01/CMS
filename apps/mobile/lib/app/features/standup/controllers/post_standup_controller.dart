import 'package:flutter/widgets.dart';
import 'package:get/get.dart';
import '../../../data/models/standup/standup_model.dart';
import '../../../data/models/team/team_model.dart';
import '../../../data/repositories/standup/standup_repository.dart';
import '../../../data/repositories/team/team_repository.dart';
import '../../../utils/exceptions/api_exception.dart';
import '../../../utils/helper/snackbars.dart';
import '../../auth/controllers/auth_controller.dart';

class PostStandupController extends GetxController {
  PostStandupController(this._standups, this._teams, this._auth);

  final StandupRepository _standups;
  final TeamRepository _teams;
  final AuthController _auth;

  final formKey = GlobalKey<FormState>();
  final yesterdayController = TextEditingController();
  final todayController = TextEditingController();
  final blockersController = TextEditingController();

  final teams = <TeamModel>[].obs;
  final selectedTeam = Rxn<TeamModel>();
  final isLoading = true.obs;
  final isLoadingUpdate = false.obs;
  final isSubmitting = false.obs;
  final alreadyPosted = false.obs;
  final errorMessage = RxnString();

  @override
  void onInit() {
    super.onInit();
    loadTeams();
  }

  Future<void> loadTeams() async {
    isLoading.value = true;
    errorMessage.value = null;
    try {
      teams.assignAll(await _teams.myTeams());
      final first = teams.firstWhereOrNull((t) => t.canPostStandup) ?? teams.firstOrNull;
      if (first != null) await selectTeam(first);
    } on ApiException catch (e) {
      errorMessage.value = e.message;
    } finally {
      isLoading.value = false;
    }
  }

  /// Switching team loads my update for that team so I can edit it.
  Future<void> selectTeam(TeamModel team) async {
    selectedTeam.value = team;
    final userId = _auth.user.value?.id;
    if (userId == null) return;
    isLoadingUpdate.value = true;
    try {
      final mine = await _standups.myUpdateToday(team.id, userId);
      alreadyPosted.value = mine != null;
      yesterdayController.text = mine?.yesterday ?? '';
      todayController.text = mine?.today ?? '';
      blockersController.text = mine?.blockers ?? '';
    } on ApiException catch (e) {
      Snackbars.error(e.message);
    } finally {
      isLoadingUpdate.value = false;
    }
  }

  Future<void> submit() async {
    final team = selectedTeam.value;
    if (team == null || !(formKey.currentState?.validate() ?? false)) return;
    isSubmitting.value = true;
    try {
      await _standups.post(
        team.id,
        StandupModel(
          userId: _auth.user.value?.id ?? '',
          yesterday: yesterdayController.text.trim(),
          today: todayController.text.trim(),
          blockers: blockersController.text.trim(),
        ),
      );
      Get.back();
      Snackbars.success('standup_posted'.tr);
    } on ApiException catch (e) {
      Snackbars.error(e.message);
    } finally {
      isSubmitting.value = false;
    }
  }

  @override
  void onClose() {
    yesterdayController.dispose();
    todayController.dispose();
    blockersController.dispose();
    super.onClose();
  }
}
