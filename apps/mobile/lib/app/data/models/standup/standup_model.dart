class StandupModel {
  const StandupModel({
    required this.userId,
    required this.yesterday,
    required this.today,
    required this.blockers,
  });

  final String userId;
  final String yesterday;
  final String today;
  final String blockers;

  factory StandupModel.fromJson(Map<String, dynamic> json) => StandupModel(
        userId: json['userId'] as String,
        yesterday: (json['yesterday'] ?? '') as String,
        today: (json['today'] ?? '') as String,
        blockers: (json['blockers'] ?? '') as String,
      );

  Map<String, dynamic> toJson() => {
        'yesterday': yesterday,
        'today': today,
        'blockers': blockers,
      };
}
