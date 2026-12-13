import '../../../utils/constants/api_endpoints.dart';
import '../../models/team/team_model.dart';
import '../../services/standup_api/standup_api_service.dart';

class TeamRepository {
  TeamRepository(this._api);

  final StandupApiService _api;

  Future<List<TeamModel>> myTeams() async {
    final data = await _api.get(ApiEndpoints.teams);
    return (data['teams'] as List).map((t) => TeamModel.fromJson(t as Map<String, dynamic>)).toList();
  }
}
