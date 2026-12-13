import '../../../utils/constants/api_endpoints.dart';
import '../../models/standup/standup_model.dart';
import '../../services/standup_api/standup_api_service.dart';

class StandupRepository {
  StandupRepository(this._api);

  final StandupApiService _api;

  /// My update for today in this team, or null if I haven't posted yet.
  Future<StandupModel?> myUpdateToday(String teamId, String userId) async {
    final data = await _api.get(ApiEndpoints.standups(teamId));
    final updates = (data['updates'] as List).map((u) => StandupModel.fromJson(u as Map<String, dynamic>));
    for (final update in updates) {
      if (update.userId == userId) return update;
    }
    return null;
  }

  /// Posting again on the same day replaces the earlier update.
  Future<void> post(String teamId, StandupModel update) async {
    await _api.post(ApiEndpoints.standups(teamId), body: update.toJson());
  }
}
