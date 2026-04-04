import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:math' as math;
import '../widgets/report_incident_sheet.dart';
import 'home_map_screen.dart';
import 'discover_screen.dart';
import 'advice_screen.dart';

class AlertModel {
  final String id;
  final String type;
  final String zoneName;
  final String riskLevel;
  final String message;
  final String timeAgo;
  final double distanceKm;
  bool isRead;
  final IconData icon;

  AlertModel({
    required this.id,
    required this.type,
    required this.zoneName,
    required this.riskLevel,
    required this.message,
    required this.timeAgo,
    required this.distanceKm,
    required this.isRead,
    required this.icon,
  });
}

class AlertsFeedScreen extends StatefulWidget {
  const AlertsFeedScreen({super.key});

  @override
  State<AlertsFeedScreen> createState() => _AlertsFeedScreenState();
}

class _AlertsFeedScreenState extends State<AlertsFeedScreen> {
  static const Color _navy = Color(0xFF1E293B);
  static const Color _orange = Color(0xFFF97316);
  static const Color _grey = Color(0xFF64748B);

  // Filters
  final List<String> _filters = ['All', 'HIGH', 'MEDIUM', 'LOW', 'Nearby (<2km)'];
  String _selectedFilter = 'All';

  // Bottom Nav
  int _bottomNavIndex = 3;

  // Data
  final List<AlertModel> _alerts = [
    AlertModel(id: '1', type: 'Flood', riskLevel: 'HIGH', zoneName: 'Andheri East Zone 3', message: 'Heavy flooding on SV Road. Avoid underpasses immediately.', distanceKm: 1.2, timeAgo: '2 min ago', isRead: false, icon: Icons.water),
    AlertModel(id: '2', type: 'Flood', riskLevel: 'HIGH', zoneName: 'Dharavi Sector 5', message: 'Flash flood warning issued. Evacuate low-lying homes.', distanceKm: 2.8, timeAgo: '9 min ago', isRead: false, icon: Icons.water),
    AlertModel(id: '3', type: 'Road Block', riskLevel: 'MEDIUM', zoneName: 'Kurla West', message: 'Tree fallen on LBS Marg blocking traffic. Expect delays.', distanceKm: 3.4, timeAgo: '18 min ago', isRead: false, icon: Icons.block),
    AlertModel(id: '4', type: 'Flood', riskLevel: 'MEDIUM', zoneName: 'Bandra East', message: 'Waterlogging near BKC underpass. Use alternate routes.', distanceKm: 3.9, timeAgo: '34 min ago', isRead: true, icon: Icons.water),
    AlertModel(id: '5', type: 'Heatwave', riskLevel: 'MEDIUM', zoneName: 'Sion', message: 'Extreme heat advisory. Avoid outdoor activity 12pm–4pm.', distanceKm: 4.1, timeAgo: '1 hr ago', isRead: true, icon: Icons.wb_sunny),
    AlertModel(id: '6', type: 'Road Block', riskLevel: 'LOW', zoneName: 'Powai', message: 'Hiranandani road partially blocked for emergency repair work.', distanceKm: 4.5, timeAgo: '1.5 hr ago', isRead: true, icon: Icons.construction),
    AlertModel(id: '7', type: 'Power Outage', riskLevel: 'LOW', zoneName: 'Malad West', message: 'Scheduled power outage 10am–2pm. Keep devices charged.', distanceKm: 4.8, timeAgo: '2 hr ago', isRead: true, icon: Icons.flash_off),
    AlertModel(id: '8', type: 'Flood', riskLevel: 'LOW', zoneName: 'Borivali West', message: 'Minor waterlogging near station. Passable with caution.', distanceKm: 5.0, timeAgo: '3 hr ago', isRead: true, icon: Icons.water),
  ];

  int get unreadCount => _alerts.where((a) => !a.isRead).length;

  List<AlertModel> get _filteredAlerts {
    if (_selectedFilter == 'All') return _alerts;
    if (_selectedFilter == 'Nearby (<2km)') return _alerts.where((a) => a.distanceKm < 2.0).toList();
    return _alerts.where((a) => a.riskLevel == _selectedFilter).toList();
  }

  void _onNavTapped(int index) {
    if (index == 2) {
      showModalBottomSheet(
        context: context,
        isScrollControlled: true,
        backgroundColor: Colors.transparent,
        builder: (context) => const ReportIncidentSheet(),
      );
      return;
    }
    if (index == 0) {
      Navigator.pushReplacement(context, PageRouteBuilder(pageBuilder: (_, __, ___) => const DiscoverScreen(), transitionDuration: Duration.zero));
    } else if (index == 1) {
      Navigator.pushReplacement(context, PageRouteBuilder(pageBuilder: (_, __, ___) => const HomeMapScreen(), transitionDuration: Duration.zero));
    } else if (index == 4) {
      Navigator.pushReplacement(context, PageRouteBuilder(pageBuilder: (_, __, ___) => const AdviceScreen(), transitionDuration: Duration.zero));
    } else {
      setState(() => _bottomNavIndex = index);
    }
  }

  void _markAllRead() {
    setState(() {
      for (var a in _alerts) {
        a.isRead = true;
      }
    });
  }

  Future<void> _refresh() async {
    await Future.delayed(const Duration(seconds: 1));
    setState(() {
      _alerts.insert(0, AlertModel(
        id: math.Random().nextInt(10000).toString(),
        type: 'Other',
        riskLevel: 'HIGH',
        zoneName: 'New Alert Zone',
        message: 'Sudden incoming alert reported by the system.',
        distanceKm: 0.5,
        timeAgo: 'Just now',
        isRead: false,
        icon: Icons.warning,
      ));
    });
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('1 new alert loaded')));
    }
  }

  Color _getRiskColor(String risk) {
    switch (risk) {
      case 'HIGH': return const Color(0xFFEF4444);
      case 'MEDIUM': return _orange;
      case 'LOW': return const Color(0xFFEAB308);
      default: return _grey;
    }
  }

  void _openDetailSheet(AlertModel alert) {
    setState(() => alert.isRead = true);
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.55,
        maxChildSize: 0.85,
        minChildSize: 0.3,
        builder: (context, scrollController) => Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Column(
            children: [
              Container(
                margin: const EdgeInsets.only(top: 12, bottom: 20),
                height: 4, width: 40,
                decoration: BoxDecoration(color: const Color(0xFFE2E8F0), borderRadius: BorderRadius.circular(2)),
              ),
              Expanded(
                child: ListView(
                  controller: scrollController,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(color: _getRiskColor(alert.riskLevel).withValues(alpha: 0.12), borderRadius: BorderRadius.circular(6)),
                          child: Text(alert.riskLevel, style: TextStyle(color: _getRiskColor(alert.riskLevel), fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 0.5)),
                        ),
                        const Spacer(),
                        Text(alert.timeAgo, style: const TextStyle(color: _grey, fontSize: 12)),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Text(alert.zoneName, style: const TextStyle(color: _navy, fontSize: 22, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Icon(Icons.location_on, color: _orange, size: 15),
                        const SizedBox(width: 4),
                        Text('${alert.distanceKm} km from your location', style: const TextStyle(color: _grey, fontSize: 13)),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Container(
                      decoration: BoxDecoration(color: const Color(0xFFF8FAFC), borderRadius: BorderRadius.circular(12)),
                      padding: const EdgeInsets.all(16),
                      child: Text(alert.message, style: const TextStyle(color: Color(0xFF374151), fontSize: 14, height: 1.5)),
                    ),
                    const SizedBox(height: 20),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () {
                              Navigator.pop(context);
                              _onNavTapped(1);
                            },
                            icon: const Icon(Icons.map_outlined, size: 18),
                            label: const Text('View on Map'),
                            style: OutlinedButton.styleFrom(
                              foregroundColor: _orange, side: const BorderSide(color: _orange),
                              padding: const EdgeInsets.symmetric(vertical: 12),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                            ),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: ElevatedButton.icon(
                            onPressed: () {
                              Navigator.pop(context);
                              Navigator.pushReplacement(context, PageRouteBuilder(pageBuilder: (_, __, ___) => AdviceScreen(autoOpenTopicType: alert.type), transitionDuration: Duration.zero));
                            },
                            icon: const Icon(Icons.health_and_safety_outlined, size: 18),
                            label: const Text('Safety Tips'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: _orange, foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(vertical: 12),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 30),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        centerTitle: false,
        title: const Text('Alerts', style: TextStyle(color: _navy, fontSize: 20, fontWeight: FontWeight.bold)),
        actions: [
          Center(
            child: Stack(
              clipBehavior: Clip.none,
              children: [
                const Icon(Icons.notifications, color: _navy),
                if (unreadCount > 0)
                  Positioned(
                    top: -2, right: -2,
                    child: Container(
                      padding: const EdgeInsets.all(4),
                      decoration: const BoxDecoration(color: Colors.red, shape: BoxShape.circle),
                      child: Text(unreadCount.toString(), style: const TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold)),
                    ),
                  )
              ],
            ),
          ),
          const SizedBox(width: 8),
          TextButton(
            onPressed: _markAllRead,
            child: const Text('Mark all read', style: TextStyle(color: _orange, fontSize: 12)),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: Column(
        children: [
          // Banner
          AnimatedContainer(
            duration: const Duration(milliseconds: 300),
            height: unreadCount > 0 ? 44.0 : 0.0,
            color: const Color(0xFFFEF3C7),
            clipBehavior: Clip.hardEdge,
            child: SingleChildScrollView(
              physics: const NeverScrollableScrollPhysics(),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                child: Row(
                  children: [
                    const Icon(Icons.info_outline, color: Color(0xFFD97706), size: 16),
                    const SizedBox(width: 8),
                    Text('$unreadCount new alerts in your area', style: const TextStyle(color: Color(0xFFD97706), fontSize: 13, fontWeight: FontWeight.w600)),
                  ],
                ),
              ),
            ),
          ),

          // Filters
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            child: Row(
              children: _filters.map((f) {
                final isSelected = _selectedFilter == f;
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: GestureDetector(
                    onTap: () => setState(() => _selectedFilter = f),
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      decoration: BoxDecoration(
                        color: isSelected ? _orange : Colors.white,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: isSelected ? _orange : const Color(0xFFE2E8F0)),
                      ),
                      child: Text(f, style: TextStyle(color: isSelected ? Colors.white : _grey, fontSize: 13, fontWeight: isSelected ? FontWeight.bold : FontWeight.normal)),
                    ),
                  ),
                );
              }).toList(),
            ),
          ),

          // List
          Expanded(
            child: _filteredAlerts.isEmpty
                ? Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: const [
                        Icon(Icons.notifications_off, color: _grey, size: 48),
                        SizedBox(height: 12),
                        Text('No alerts match this filter', style: TextStyle(color: _grey)),
                      ],
                    ),
                  )
                : RefreshIndicator(
                    color: _orange,
                    onRefresh: _refresh,
                    child: ListView.builder(
                      padding: const EdgeInsets.only(left: 16, right: 16, bottom: 20),
                      itemCount: _filteredAlerts.length,
                      itemBuilder: (context, index) {
                        final alert = _filteredAlerts[index];
                        return Dismissible(
                          key: ValueKey(alert.id),
                          direction: DismissDirection.endToStart,
                          background: Container(
                            margin: const EdgeInsets.only(bottom: 12),
                            decoration: BoxDecoration(color: const Color(0xFFDC2626), borderRadius: BorderRadius.circular(16)),
                            alignment: Alignment.centerRight,
                            padding: const EdgeInsets.symmetric(horizontal: 20),
                            child: const Icon(Icons.delete_outline, color: Colors.white),
                          ),
                          onDismissed: (_) {
                            final idx = _alerts.indexOf(alert);
                            setState(() => _alerts.remove(alert));
                            ScaffoldMessenger.of(context).showSnackBar(SnackBar(
                              content: const Text('Alert dismissed'),
                              action: SnackBarAction(label: 'Undo', textColor: _orange, onPressed: () => setState(() => _alerts.insert(idx, alert))),
                            ));
                          },
                          child: GestureDetector(
                            onTap: () => _openDetailSheet(alert),
                            child: Container(
                              margin: const EdgeInsets.only(bottom: 12),
                              decoration: BoxDecoration(
                                color: alert.isRead ? const Color(0xFFF8FAFC) : Colors.white,
                                borderRadius: BorderRadius.circular(16),
                                border: Border(left: BorderSide(color: alert.isRead ? const Color(0xFFE2E8F0) : _orange, width: 4)),
                                boxShadow: alert.isRead ? [] : [BoxShadow(color: Colors.black.withValues(alpha: 0.05), blurRadius: 10, offset: const Offset(0, 4))],
                              ),
                              child: Padding(
                                padding: const EdgeInsets.all(14),
                                child: Row(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.all(10),
                                      decoration: BoxDecoration(color: _getRiskColor(alert.riskLevel).withValues(alpha: 0.1), borderRadius: BorderRadius.circular(10)),
                                      child: Icon(alert.icon, color: _getRiskColor(alert.riskLevel), size: 20),
                                    ),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            children: [
                                              Expanded(child: Text(alert.zoneName, style: const TextStyle(color: _navy, fontSize: 14, fontWeight: FontWeight.bold))),
                                              Text(alert.timeAgo, style: const TextStyle(color: _grey, fontSize: 11)),
                                            ],
                                          ),
                                          const SizedBox(height: 4),
                                          Text(alert.message, style: const TextStyle(color: _grey, fontSize: 12), maxLines: 2, overflow: TextOverflow.ellipsis),
                                          const SizedBox(height: 8),
                                          Row(
                                            children: [
                                              const Icon(Icons.location_on, size: 12, color: _grey),
                                              const SizedBox(width: 4),
                                              Text('${alert.distanceKm} km away', style: const TextStyle(color: _grey, fontSize: 11)),
                                              if (!alert.isRead) ...[
                                                const Spacer(),
                                                Container(width: 8, height: 8, decoration: const BoxDecoration(color: _orange, shape: BoxShape.circle)),
                                              ]
                                            ],
                                          )
                                        ],
                                      ),
                                    )
                                  ],
                                ),
                              ),
                            ),
                          ),
                        );
                      },
                    ),
                  ),
          ),
        ],
      ),
      bottomNavigationBar: _buildBottomNav(),
    );
  }

  Widget _buildBottomNav() {
    return Container(
      decoration: BoxDecoration(color: Colors.white, boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.08), blurRadius: 12, offset: const Offset(0, -2))]),
      child: BottomNavigationBar(
        currentIndex: _bottomNavIndex,
        onTap: _onNavTapped,
        selectedItemColor: _orange,
        unselectedItemColor: const Color(0xFF94A3B8),
        backgroundColor: Colors.transparent,
        elevation: 0,
        type: BottomNavigationBarType.fixed,
        selectedLabelStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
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
              decoration: BoxDecoration(color: _orange, shape: BoxShape.circle, boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.2), blurRadius: 6, offset: const Offset(0, 2))]),
              child: const Icon(Icons.add, color: Colors.white, size: 24),
            ),
            label: '',
          ),
          BottomNavigationBarItem(
            icon: Stack(
              clipBehavior: Clip.none,
              children: [
                const Icon(Icons.notifications),
                if (unreadCount > 0)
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
