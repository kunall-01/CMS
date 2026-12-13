class TeamModel {
  const TeamModel({required this.id, required this.name, this.myRole});

  final String id;
  final String name;
  final String? myRole; // admin | scrum_master | member | viewer

  bool get canPostStandup => myRole != null && myRole != 'viewer';

  factory TeamModel.fromJson(Map<String, dynamic> json) => TeamModel(
        id: json['id'] as String,
        name: json['name'] as String,
        myRole: json['myRole'] as String?,
      );
}
