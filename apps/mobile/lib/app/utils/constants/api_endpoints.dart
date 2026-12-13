/// Every API path the app calls. All of them go through the API gateway.
class ApiEndpoints {
  ApiEndpoints._();

  // auth (Better Auth)
  static const String signInEmail = '/api/auth/sign-in/email';
  static const String signInSocial = '/api/auth/sign-in/social';
  static const String signOut = '/api/auth/sign-out';
  static const String me = '/api/me';

  // scrum
  static const String myTasks = '/api/me/tasks';
  static const String teams = '/api/teams';
  static String taskStatus(String taskId) => '/api/tasks/$taskId/status';
  static String standups(String teamId) => '/api/teams/$teamId/standups';
}
