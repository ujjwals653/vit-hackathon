import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import '../widgets/report_incident_sheet.dart';
import 'discover_screen.dart';
import 'alerts_feed_screen.dart';
import 'advice_screen.dart';

class HomeMapScreen extends StatefulWidget {
  const HomeMapScreen({super.key});

  @override
  State<HomeMapScreen> createState() => _HomeMapScreenState();
}

class _HomeMapScreenState extends State<HomeMapScreen> {
  // ── Constants ──────────────────────────────────────────────────────────────
  static const Color _navy = Color(0xFF1E293B);
  static const Color _orange = Color(0xFFF97316);
  static const Color _grey = Color(0xFF64748B);
  static const LatLng _mumbaiCenter = LatLng(19.0760, 72.8777);

  // ── State ──────────────────────────────────────────────────────────────────
  final MapController _mapController = MapController();
  int _bottomNavIndex = 1;
  final bool _isOffline = false;
  bool _offlineBannerVisible = true;

  // ── Alert data ─────────────────────────────────────────────────────────────
  final List<_AlertCard> _alerts = const [
    _AlertCard(
      severity: 'HIGH',
      zone: 'Dharavi Zone',
      time: '10:42 AM',
      message: 'Severe flooding reported. Evacuation in progress on 60-Ft Rd.',
      color: Color(0xFFEF4444),
    ),
    _AlertCard(
      severity: 'MEDIUM',
      zone: 'Andheri East',
      time: '09:15 AM',
      message: 'Waterlogging near Metro Station – avoid underpass.',
      color: Color(0xFFF97316),
    ),
    _AlertCard(
      severity: 'LOW',
      zone: 'Bandra West',
      time: '08:50 AM',
      message: 'Light rain expected. Carry umbrella, roads slippery.',
      color: Color(0xFFEAB308),
    ),
  ];

  // ── Zone circles as polygons (approximated) ────────────────────────────────
  // flutter_map CircleLayer draws circles in screen pixels, not meters.
  // We use a helper to generate lat/lng polygon points for accurate meter radii.

  List<Polygon> get _zonePolygons => [
    Polygon(
      points: _circlePoints(const LatLng(19.0760, 72.8777), 1000),
      color: const Color(0xFFEF4444).withValues(alpha: 0.28),
      borderColor: const Color(0xFFEF4444),
      borderStrokeWidth: 2,
    ),
    Polygon(
      points: _circlePoints(const LatLng(19.0850, 72.8900), 800),
      color: const Color(0xFFF97316).withValues(alpha: 0.28),
      borderColor: const Color(0xFFF97316),
      borderStrokeWidth: 2,
    ),
    Polygon(
      points: _circlePoints(const LatLng(19.0650, 72.8700), 600),
      color: const Color(0xFF22C55E).withValues(alpha: 0.28),
      borderColor: const Color(0xFF22C55E),
      borderStrokeWidth: 2,
    ),
  ];

  // ── Markers ────────────────────────────────────────────────────────────────
  List<Marker> get _zoneMarkers => [
    const Marker(
      point: LatLng(19.0760, 72.8777),
      width: 40,
      height: 40,
      child: Icon(Icons.location_pin, color: Color(0xFFEF4444), size: 40),
    ),
    const Marker(
      point: LatLng(19.0850, 72.8900),
      width: 40,
      height: 40,
      child: Icon(Icons.location_pin, color: Color(0xFFF97316), size: 40),
    ),
    const Marker(
      point: LatLng(19.0650, 72.8700),
      width: 40,
      height: 40,
      child: Icon(Icons.location_pin, color: Color(0xFF22C55E), size: 40),
    ),
  ];

  /// Generates ~64 lat/lng points forming a circle of [radiusMeters] around [center].
  List<LatLng> _circlePoints(
    LatLng center,
    double radiusMeters, {
    int steps = 64,
  }) {
    const double earthRadius = 6378137.0;
    final double lat = center.latitudeInRad;
    final double lng = center.longitudeInRad;
    final double d = radiusMeters / earthRadius;

    return List.generate(steps + 1, (i) {
      final double angle = (2 * math.pi * i) / steps;
      final double pLat = math.asin(
        math.sin(lat) * math.cos(d) +
            math.cos(lat) * math.sin(d) * math.cos(angle),
      );
      final double pLng =
          lng +
          math.atan2(
            math.sin(angle) * math.sin(d) * math.cos(lat),
            math.cos(d) - math.sin(lat) * math.sin(pLat),
          );
      return LatLng(pLat * 180 / math.pi, pLng * 180 / math.pi);
    });
  }

  @override
  void initState() {
    super.initState();
    SystemChrome.setSystemUIOverlayStyle(
      const SystemUiOverlayStyle(
        statusBarColor: Colors.transparent,
        statusBarIconBrightness: Brightness.dark,
      ),
    );
  }

  @override
  void dispose() {
    _mapController.dispose();
    super.dispose();
  }

  void _onNavTapped(int index) {
    if (index == 2) {
      _openReportSheet();
      return;
    }
    if (index == 0) {
      Navigator.pushReplacement(
        context,
        PageRouteBuilder(
          pageBuilder: (_, __, ___) => const DiscoverScreen(),
          transitionDuration: Duration.zero,
        ),
      );
    } else if (index == 3) {
      Navigator.pushReplacement(
        context,
        PageRouteBuilder(
          pageBuilder: (_, __, ___) => const AlertsFeedScreen(),
          transitionDuration: Duration.zero,
        ),
      );
    } else if (index == 4) {
      Navigator.pushReplacement(
        context,
        PageRouteBuilder(
          pageBuilder: (_, __, ___) => const AdviceScreen(),
          transitionDuration: Duration.zero,
        ),
      );
    } else {
      setState(() => _bottomNavIndex = index);
    }
  }

  void _openReportSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => const ReportIncidentSheet(),
    );
  }

  // ── Build ──────────────────────────────────────────────────────────────────

  @override
  Widget build(BuildContext context) {
    final bottomPadding = MediaQuery.of(context).padding.bottom;
    final topPadding = MediaQuery.of(context).padding.top;

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      extendBody: true,
      extendBodyBehindAppBar: true,
      body: Stack(
        children: [
          // ── Full-screen flutter_map ────────────────────────────────────
          FlutterMap(
            mapController: _mapController,
            options: MapOptions(
              initialCenter: _mumbaiCenter,
              initialZoom: 13.5,
              interactionOptions: const InteractionOptions(
                flags: InteractiveFlag.all,
              ),
            ),
            children: [
              // OSM tile layer — no API key needed
              TileLayer(
                urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                userAgentPackageName: 'com.example.user_app',
                maxZoom: 19,
              ),
              // Danger zone circles (rendered as polygons)
              PolygonLayer(polygons: _zonePolygons),
              // Markers pinning the exact incident centers
              MarkerLayer(markers: _zoneMarkers),
            ],
          ),

          // ── Offline banner ────────────────────────────────────────────
          if (_isOffline && _offlineBannerVisible)
            _buildOfflineBanner(topPadding),



          // ── Alert cards Draggable Sheet ───────────────────────────────
          Positioned.fill(
            child: DraggableScrollableSheet(
              initialChildSize: 0.22, // handle + 1 card
              minChildSize: 0.22,
              maxChildSize: 0.8,
              builder: (context, scrollController) {
                return Container(
                  decoration: BoxDecoration(
                    color: const Color(0xFFF8FAFC),
                    borderRadius: const BorderRadius.vertical(
                      top: Radius.circular(24),
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.1),
                        blurRadius: 16,
                        offset: const Offset(0, -4),
                      ),
                    ],
                  ),
                  child: Column(
                    children: [
                      // Drag handle
                      Container(
                        margin: const EdgeInsets.only(top: 12, bottom: 16),
                        height: 4,
                        width: 40,
                        decoration: BoxDecoration(
                          color: const Color(0xFFCBD5E1),
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),

                      // ── Alert Cards ────────────────────────────────────────
                      Expanded(
                        child: ListView.builder(
                          controller: scrollController,
                          padding: EdgeInsets.only(
                            left: 16,
                            right: 16,
                            bottom: 72 + bottomPadding,
                          ),
                          itemCount: _alerts.length,
                          itemBuilder: (context, index) {
                            return Padding(
                              padding: const EdgeInsets.only(bottom: 12),
                              child: _buildAlertCardItem(_alerts[index]),
                            );
                          },
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
      bottomNavigationBar: _buildBottomNav(bottomPadding),
    );
  }

  // ── Offline banner ─────────────────────────────────────────────────────────

  Widget _buildOfflineBanner(double topPadding) {
    return Positioned(
      top: topPadding,
      left: 0,
      right: 0,
      child: Material(
        color: Colors.transparent,
        child: Container(
          color: const Color(0xFFEF4444),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 7),
          child: Row(
            children: [
              const Icon(Icons.wifi_off, color: Colors.white, size: 14),
              const SizedBox(width: 8),
              const Expanded(
                child: Text(
                  'Offline — 1 report queued',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              GestureDetector(
                onTap: () => setState(() => _offlineBannerVisible = false),
                child: const Icon(Icons.close, color: Colors.white, size: 16),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildAlertCardItem(_AlertCard alert) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.12),
            blurRadius: 16,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: [
          // Left severity stripe
          Container(
            width: 4,
            decoration: BoxDecoration(
              color: alert.color,
              borderRadius: const BorderRadius.only(
                topLeft: Radius.circular(16),
                bottomLeft: Radius.circular(16),
              ),
            ),
          ),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 3,
                        ),
                        decoration: BoxDecoration(
                          color: alert.color.withValues(alpha: 0.12),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          alert.severity,
                          style: TextStyle(
                            color: alert.color,
                            fontSize: 10,
                            fontWeight: FontWeight.w800,
                            letterSpacing: 0.5,
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          alert.zone,
                          style: const TextStyle(
                            color: _navy,
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      Text(
                        alert.time,
                        style: const TextStyle(
                          color: _grey,
                          fontSize: 11,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(
                    alert.message,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: _grey,
                      fontSize: 12,
                      height: 1.4,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }



  // ── Bottom nav ─────────────────────────────────────────────────────────────

  Widget _buildBottomNav(double bottomPadding) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.08),
            blurRadius: 12,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: BottomNavigationBar(
        currentIndex: _bottomNavIndex,
        onTap: _onNavTapped,
        selectedItemColor: _orange,
        unselectedItemColor: const Color(0xFF94A3B8),
        backgroundColor: Colors.transparent,
        elevation: 0,
        type: BottomNavigationBarType.fixed,
        selectedLabelStyle: const TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w600,
        ),
        unselectedLabelStyle: const TextStyle(fontSize: 11),
        showSelectedLabels: true,
        showUnselectedLabels: true,
        items: [
          const BottomNavigationBarItem(icon: Icon(Icons.home), label: 'Home'),
          const BottomNavigationBarItem(icon: Icon(Icons.map), label: 'Map'),
          BottomNavigationBarItem(
            icon: Container(
              padding: const EdgeInsets.all(12),
              margin: const EdgeInsets.only(top: 4),
              decoration: BoxDecoration(
                color: _orange,
                shape: BoxShape.circle,
                boxShadow: [
                  BoxShadow(color: Colors.black.withValues(alpha: 0.2), blurRadius: 6, offset: const Offset(0, 2))
                ],
              ),
              child: const Icon(Icons.add, color: Colors.white, size: 24),
            ),
            label: '',
          ),
          BottomNavigationBarItem(
            icon: Stack(
              clipBehavior: Clip.none,
              children: [
                const Icon(Icons.notifications),
                Positioned(
                  top: -2, right: -2,
                  child: Container(width: 8, height: 8, decoration: const BoxDecoration(color: Colors.red, shape: BoxShape.circle)),
                )
              ],
            ),
            label: 'Alerts',
          ),
          const BottomNavigationBarItem(icon: Icon(Icons.health_and_safety), label: 'Advice'),
        ],
      ),
    );
  }
}

// ── Alert data class ────────────────────────────────────────────────────────

class _AlertCard {
  final String severity;
  final String zone;
  final String time;
  final String message;
  final Color color;

  const _AlertCard({
    required this.severity,
    required this.zone,
    required this.time,
    required this.message,
    required this.color,
  });
}
