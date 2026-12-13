class UserModel {
  const UserModel({
    required this.id,
    required this.name,
    required this.email,
    required this.role,
    this.image,
  });

  final String id;
  final String name;
  final String email;
  final String role; // platform role: admin | user
  final String? image;

  String get firstName => name.trim().split(' ').first;

  factory UserModel.fromJson(Map<String, dynamic> json) => UserModel(
        id: json['id'] as String,
        name: (json['name'] ?? '') as String,
        email: json['email'] as String,
        role: (json['role'] ?? 'user') as String,
        image: json['image'] as String?,
      );
}
