import 'dart:math';

import 'package:get/get.dart';
import 'package:quiver/core.dart';
import 'package:smt_movil/app/data/constants.dart';
import 'package:smt_movil/app/data/preference.service.dart';
import 'package:smt_movil/app/data/supabase.service.dart';
import 'package:smt_movil/app/routes/app_pages.dart';
import 'package:smt_movil/models/index.dart';

class HomeController extends GetxController {

  final userLoged = User().obs;
  final loading = true.obs;
  final isOnline = true.obs;
  final assignedCount = num.parse('0').obs;
  final completedCount = num.parse('0').obs;
  final kmTotal = num.parse('0').obs;
  final activeRoute = RouteMap().obs;
  final todayRoutes = <TransportAssignment>[].obs;
  final hasTransportAssignments = false.obs;
  final transportAssignments = <TransportAssignment>[].obs;
  final currentTransportAssignment = TransportAssignment().obs;
  final supabase = Get.put(SupabaseService());
  final hasActive = false.obs;

  final now = DateTime.now();
  

  @override
  void onInit() {
    super.onInit();
    getInitialData();
  }

  Future<void> getInitialData() async {
    userLoged.value = await PreferenceService.getSession();
    assignedCount.value = Random().nextInt(10);
    completedCount.value = Random().nextInt(15);
    kmTotal.value = Random().nextInt(20);

    final resultTransportAssignments = await supabase.select(TRANSPORT_ASSIGNMENTS, filters: {"driver_id": userLoged.value.id, "status": [STATUS_PENDING, STATUS_IN_PROGRESS, STATUS_COMPLETED]});
    transportAssignments.value = (resultTransportAssignments as Iterable).map((ta) => TransportAssignment.fromJson(ta)).toList();
    print("transportAssignments.length");
    print(transportAssignments.length);
    if (transportAssignments.isNotEmpty) {
      
      final startOfDay = DateTime(now.year, now.month, now.day);                    // 00:00:00.000
      final endOfDay   = DateTime(now.year, now.month, now.day, 23, 59, 59, 999);  // 23:59:59.999
      assignedCount.value = transportAssignments.length;

      todayRoutes.value = transportAssignments.where((t) => [STATUS_PENDING, STATUS_IN_PROGRESS].contains(t.status)).toList().where((t) {
        final d = t.assignmentDate;
        return d != null && !d.isBefore(startOfDay) && !d.isAfter(endOfDay);
      }).toList();

      final resultRoutes = await supabase.select(ROUTES, filters: {"id": transportAssignments.map((t) => t.routeId!).toSet().toList()});
      print("resultRoutes.length");
      print(resultRoutes.length);
      List<RouteMap> routes = (resultRoutes as Iterable).map((r) => RouteMap.fromJson(r)).toList();
      for (var i = 0; i < transportAssignments.length; i++) {
        TransportAssignment transport = transportAssignments[i];
        print("transport");
        print(transport.toJson());
        print("--------------");
        RouteMap routeFound = routes.singleWhere((r) => r.id == transport.routeId);
        transportAssignments[i] = transportAssignments[i].copyWith(route: Optional.of(routeFound));
        print("transportAssignments[i].toJson()");
        print(transportAssignments[i].toJson());
        if (transport.id == transportAssignments[i].id) {
          activeRoute.value = transportAssignments[i].route!;
        }
      }

      currentTransportAssignment.value = transportAssignments.singleWhere((ta) => ta.status == STATUS_IN_PROGRESS, orElse: () => TransportAssignment());
      if (currentTransportAssignment.value.id != null) {
        hasActive.value = true;
      } else {
        currentTransportAssignment.value = transportAssignments.singleWhere((ta) => ta.status == STATUS_PENDING, orElse: () => TransportAssignment());
        hasActive.value = true;
      }
      completedCount.value = transportAssignments.where((ta) => ta.status == STATUS_COMPLETED).length;
      kmTotal.value = transportAssignments.where((ta) => ta.status == STATUS_COMPLETED).fold(0, (m, i) => i.route!.distanceKm!);

      activeRoute.value = RouteMap(name: "Ruta en progreso - A -> B", progressText: "En camino");

      print("todayRoutes.length");
      print(todayRoutes.length);
      hasActive.value = todayRoutes.isNotEmpty;
      print("hasActive.value");
      print(hasActive.value);
      hasTransportAssignments.value = true;
    } else {
      assignedCount.value = 0;
      hasTransportAssignments.value = false;
    }

    loading.value = false;
  }

  @override
  void onReady() {
    super.onReady();
  }

  @override
  void onClose() {
    super.onClose();
  }

  Future<void> goToProfile() async {
    Get.offAllNamed(Routes.USER_PROFILE);
  }

  Future<void> refreshData() async {

  }

  Future<void> goToNotifications() async {

  }

  Future<void> openActiveRoute() async {
    print("el actual");
    Get.offAllNamed(Routes.ROUTE_ACTIVE, arguments: {"transportAssignment": currentTransportAssignment.value});
  }

  Future<void> openRoute(int index) async {

  }

  Future<void> startRoute() async {
    print("Iniciamos recorrido");
    currentTransportAssignment.value = todayRoutes.first;
    Get.offAllNamed(Routes.ROUTE_ACTIVE, arguments: {"transportAssignment": currentTransportAssignment.value});
  }

  Future<void> goToMap() async {

  }

  Future<void> goToIncidents() async {

  }

  Future<void> goToHistory() async {

  }

  Future<void> sos() async {

  }


  Future<void> goToRoutes() async {

  }

  Future<void> logout() async {
    PreferenceService.clearAll();
    Get.offAllNamed(Routes.LOGIN);
  }

  Future<void> changeProfile() async {
    if (userLoged.value.currentCompany!.roles!.length > 1) {
      Get.offAllNamed(Routes.SELECT_PROFILE);
    }
  }
}
