import 'package:get/get.dart';
import '../bindings/auth/login_binding.dart';
import '../bindings/standup/post_standup_binding.dart';
import '../bindings/tasks/today_tasks_binding.dart';
import '../features/auth/screens/login/login_screen.dart';
import '../features/auth/screens/splash/splash_screen.dart';
import '../features/standup/screens/post_standup/post_standup_screen.dart';
import '../features/tasks/screens/today_tasks/today_tasks_screen.dart';

class AppRoutes {
  AppRoutes._();

  static const String splash = '/';
  static const String login = '/login';
  static const String todayTasks = '/today';
  static const String postStandup = '/standup';

  static final List<GetPage<dynamic>> pages = [
    GetPage(name: splash, page: () => const SplashScreen()),
    GetPage(name: login, page: () => const LoginScreen(), binding: LoginBinding()),
    GetPage(name: todayTasks, page: () => const TodayTasksScreen(), binding: TodayTasksBinding()),
    GetPage(
      name: postStandup,
      page: () => const PostStandupScreen(),
      binding: PostStandupBinding(),
      transition: Transition.downToUp,
    ),
  ];
}
