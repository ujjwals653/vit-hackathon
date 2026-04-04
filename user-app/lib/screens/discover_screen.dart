import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../widgets/report_incident_sheet.dart';
import 'home_map_screen.dart';
import 'alerts_feed_screen.dart';
import 'advice_screen.dart';
import 'login_screen.dart';

class DiscoverScreen extends StatefulWidget {
  const DiscoverScreen({super.key});

  @override
  State<DiscoverScreen> createState() => _DiscoverScreenState();
}

class _DiscoverScreenState extends State<DiscoverScreen> {
  static const Color _navy = Color(0xFF1E293B);
  static const Color _orange = Color(0xFFF97316);
  static const Color _grey = Color(0xFF64748B);

  int _bottomNavIndex = 0;

  void _onNavTapped(int index) {
    if (index == 2) {
      _openReportSheet();
      return;
    }
    if (index == 1) {
      Navigator.pushReplacement(
        context,
        PageRouteBuilder(
          pageBuilder: (_, __, ___) => const HomeMapScreen(),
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

  Future<void> _signOut() async {
    await Supabase.instance.client.auth.signOut();
    if (!mounted) return;
    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(builder: (_) => const LoginScreen()),
      (route) => false,
    );
  }

  void _openSOSBottomSheet() {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      backgroundColor: Colors.white,
      builder: (context) {
        return Padding(
          padding: const EdgeInsets.only(bottom: 30, left: 20, right: 20, top: 12),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(color: const Color(0xFFE2E8F0), borderRadius: BorderRadius.circular(2)),
              ),
              const SizedBox(height: 16),
              const Row(
                children: [
                  Icon(Icons.emergency, color: Colors.red, size: 28),
                  SizedBox(width: 10),
                  Text('Emergency SOS', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Color(0xFF1E293B))),
                ],
              ),
              const SizedBox(height: 8),
              const Text('Tap any service to call immediately. Only use in emergencies.', style: TextStyle(color: Color(0xFF64748B))),
              const SizedBox(height: 20),
              _buildSOSCallCard('National Emergency', '112', Icons.local_police, Colors.blue),
              const SizedBox(height: 12),
              _buildSOSCallCard('Ambulance & Medical', '108', Icons.local_hospital, Colors.green),
              const SizedBox(height: 12),
              _buildSOSCallCard('Fire Brigade', '101', Icons.local_fire_department, Colors.orange),
              const SizedBox(height: 12),
              _buildSOSCallCard('Disaster Management', '1078', Icons.warning, Colors.red),
            ],
          ),
        );
      },
    );
  }

  Widget _buildSOSCallCard(String title, String number, IconData icon, Color color) {
    return InkWell(
      onTap: () async {
        final uri = Uri.parse('tel:$number');
        if (await canLaunchUrl(uri)) {
          await launchUrl(uri);
        }
      },
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          border: Border.all(color: color.withValues(alpha: 0.3)),
          borderRadius: BorderRadius.circular(16),
          color: color.withValues(alpha: 0.05),
        ),
        child: Row(
          children: [
            CircleAvatar(backgroundColor: color.withValues(alpha: 0.2), child: Icon(icon, color: color)),
            const SizedBox(width: 16),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15, color: Color(0xFF1E293B))),
                Text(number, style: TextStyle(color: color, fontWeight: FontWeight.bold)),
              ],
            ),
            const Spacer(),
            Icon(Icons.call, color: color),
          ],
        ),
      ),
    );
  }

  void _openReportsSheet() {
    final List<Map<String, dynamic>> mockReports = [
      {'user': 'Rajesh K.', 'type': 'Flood', 'location': 'SV Road Underpass', 'time': '10 mins ago', 'desc': 'Knee-deep water, completely blocked for cars.', 'icon': Icons.water, 'color': const Color(0xFF3B82F6)},
      {'user': 'Priya M.', 'type': 'Road Block', 'location': 'Western Express Highway', 'time': '25 mins ago', 'desc': 'Major accident slowing traffic down drastically.', 'icon': Icons.block, 'color': const Color(0xFF8B5CF6)},
      {'user': 'Amit S.', 'type': 'Power Outage', 'location': 'Borivali West', 'time': '45 mins ago', 'desc': 'No electricity for the last 2 hours. Traffic lights off.', 'icon': Icons.flash_off, 'color': const Color(0xFFEAB308)},
      {'user': 'Anonymous', 'type': 'Building Collapse', 'location': 'Kurla East', 'time': '1 hr ago', 'desc': 'Partial wall collapse of an old structure near the station.', 'icon': Icons.apartment, 'color': const Color(0xFF64748B)},
      {'user': 'Neha D.', 'type': 'Fire', 'location': 'Andheri MIDC', 'time': '2 hrs ago', 'desc': 'Smoke visible from a factory chimney area.', 'icon': Icons.local_fire_department, 'color': const Color(0xFFEF4444)},
      {'user': 'Vijay T.', 'type': 'Landslide', 'location': 'Sanjay Gandhi NP Road', 'time': '3 hrs ago', 'desc': 'Mud and rocks on the road due to heavy rain.', 'icon': Icons.terrain, 'color': const Color(0xFF84CC16)},
      {'user': 'Anonymous', 'type': 'Heatwave', 'location': 'Dadar West', 'time': '3.5 hrs ago', 'desc': 'Extreme heat, multiple people feeling dizzy at station.', 'icon': Icons.wb_sunny, 'color': const Color(0xFFF97316)},
    ];

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.6,
        maxChildSize: 0.95,
        minChildSize: 0.4,
        builder: (context, scrollController) => Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: Column(
            children: [
              Center(
                child: Container(
                  margin: const EdgeInsets.symmetric(vertical: 12),
                  height: 4, width: 40,
                  decoration: BoxDecoration(color: const Color(0xFFE2E8F0), borderRadius: BorderRadius.circular(2)),
                ),
              ),
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                child: Row(
                  children: [
                    Icon(Icons.people, color: Color(0xFF3B82F6), size: 28),
                    SizedBox(width: 12),
                    Text('14 Community Reports', style: TextStyle(color: Color(0xFF1E293B), fontSize: 20, fontWeight: FontWeight.bold)),
                  ],
                ),
              ),
              const Divider(color: Color(0xFFF1F5F9), thickness: 1),
              Expanded(
                child: ListView.separated(
                  controller: scrollController,
                  padding: const EdgeInsets.all(16),
                  itemCount: mockReports.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemBuilder: (context, index) {
                    final r = mockReports[index];
                    return Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: const Color(0xFFE2E8F0)),
                        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.02), blurRadius: 4, offset: const Offset(0, 2))],
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              CircleAvatar(radius: 14, backgroundColor: r['color'].withValues(alpha: 0.1), child: Icon(Icons.person, size: 16, color: r['color'])),
                              const SizedBox(width: 8),
                              Text(r['user'], style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF1E293B))),
                              const Spacer(),
                              Text(r['time'], style: const TextStyle(color: Color(0xFF64748B), fontSize: 11)),
                            ],
                          ),
                          const SizedBox(height: 12),
                          Row(
                            children: [
                              Icon(r['icon'], size: 16, color: r['color']),
                              const SizedBox(width: 6),
                              Text(r['type'], style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13, color: r['color'])),
                              const SizedBox(width: 12),
                              const Icon(Icons.location_on, size: 14, color: Color(0xFF94A3B8)),
                              const SizedBox(width: 4),
                              Expanded(child: Text(r['location'], style: const TextStyle(color: Color(0xFF64748B), fontSize: 12), maxLines: 1, overflow: TextOverflow.ellipsis)),
                            ],
                          ),
                          const SizedBox(height: 8),
                          Container(
                            width: double.infinity,
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(color: const Color(0xFFF8FAFC), borderRadius: BorderRadius.circular(8)),
                            child: Text(r['desc'], style: const TextStyle(color: Color(0xFF374151), fontSize: 13)),
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  void initState() {
    super.initState();
    SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
    ));
  }

  final List<Map<String, dynamic>> _hardcodedIncidents = [
    {
      'type': 'Flood',
      'icon': Icons.water,
      'image': 'assets/images/flood.png',
      'location': 'Andheri East',
      'severity': 'HIGH',
      'color': const Color(0xFFEF4444),
      'desc': 'Waterlogging on SV Road underpass',
      'distance': '2.1 km away',
      'time': '8 min ago'
    },
    {
      'type': 'Road Block',
      'icon': Icons.block,
      'image': 'assets/images/road_block.png',
      'location': 'Kurla West',
      'severity': 'MEDIUM',
      'color': const Color(0xFFF97316),
      'desc': 'Tree fallen on LBS Marg near station',
      'distance': '3.4 km away',
      'time': '22 min ago'
    },
    {
      'type': 'Heatwave',
      'icon': Icons.wb_sunny,
      'image': 'assets/images/heatwave.png',
      'location': 'Dharavi',
      'severity': 'MEDIUM',
      'color': const Color(0xFFF97316),
      'desc': 'Extreme heat advisory, stay indoors 12–4pm',
      'distance': '4.1 km away',
      'time': '1 hr ago'
    },
    {
      'type': 'Power Outage',
      'icon': Icons.flash_off,
      'image': 'assets/images/power_outage.png',
      'location': 'Malad West',
      'severity': 'LOW',
      'color': const Color(0xFFEAB308),
      'desc': 'Scheduled outage 10am–2pm today',
      'distance': '4.8 km away',
      'time': '2 hr ago'
    },
  ];

  @override
  Widget build(BuildContext context) {
    final bottomPadding = MediaQuery.of(context).padding.bottom;
    
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      extendBody: true,
      body: Stack(
        children: [
          SingleChildScrollView(
            padding: EdgeInsets.only(bottom: 80 + bottomPadding + 80), // Fab + bottom nav space
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // ── Top Section ──
                Padding(
                  padding: const EdgeInsets.only(left: 16, right: 16, top: 52),
                  child: Row(
                    children: [
                      const Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Good Morning 👋', style: TextStyle(color: _grey, fontSize: 13)),
                          Text('Mumbai Resilience', style: TextStyle(color: _navy, fontSize: 22, fontWeight: FontWeight.bold)),
                        ],
                      ),
                      const Spacer(),
                      ElevatedButton.icon(
                        onPressed: _openSOSBottomSheet,
                        icon: const Icon(Icons.emergency, size: 16),
                        label: const Text('SOS', style: TextStyle(fontWeight: FontWeight.bold)),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.red.shade600,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                          minimumSize: Size.zero,
                          tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                          elevation: 0,
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                        ),
                      ),
                      const SizedBox(width: 12),
                      // ── Avatar with logout popup ──
                      Builder(builder: (ctx) {
                        final user = Supabase.instance.client.auth.currentUser;
                        final name = user?.userMetadata?['full_name'] as String? ?? 'User';
                        final initials = name.isNotEmpty
                            ? name.trim().split(' ').map((e) => e.isNotEmpty ? e[0] : '').take(2).join().toUpperCase()
                            : 'U';
                        return PopupMenuButton<String>(
                          offset: const Offset(0, 50),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                          onSelected: (val) {
                            if (val == 'logout') _signOut();
                          },
                          itemBuilder: (_) => [
                            PopupMenuItem(
                              enabled: false,
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(name, style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF1E293B), fontSize: 14)),
                                  if (user?.userMetadata?['phone'] != null)
                                    Text('+91 ${user?.userMetadata?['phone']}', style: const TextStyle(color: Color(0xFF64748B), fontSize: 12)),
                                ],
                              ),
                            ),
                            const PopupMenuDivider(),
                            const PopupMenuItem(
                              value: 'logout',
                              child: Row(
                                children: [
                                  Icon(Icons.logout_rounded, color: Color(0xFFBE123C), size: 18),
                                  SizedBox(width: 10),
                                  Text('Log Out', style: TextStyle(color: Color(0xFFBE123C), fontWeight: FontWeight.w600)),
                                ],
                              ),
                            ),
                          ],
                          child: CircleAvatar(
                            radius: 22,
                            backgroundColor: const Color(0xFFFFF7ED),
                            child: Text(
                              initials,
                              style: const TextStyle(color: _orange, fontWeight: FontWeight.bold, fontSize: 14),
                            ),
                          ),
                        );
                      }),
                    ],
                  ),
                ),
                
                const SizedBox(height: 16),
                
                // ── Search bar ──
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Container(
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: const Color(0xFFE2E8F0), width: 1.5),
                    ),
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    child: Row(
                      children: [
                        const Icon(Icons.search, color: Color(0xFF94A3B8)),
                        const SizedBox(width: 10),
                        const Expanded(
                          child: TextField(
                            decoration: InputDecoration(
                              hintText: 'Search area, incident type...',
                              hintStyle: TextStyle(color: _grey, fontSize: 14),
                              border: InputBorder.none,
                              isDense: true,
                              contentPadding: EdgeInsets.zero,
                            ),
                          ),
                        ),
                        const Icon(Icons.tune, color: _orange, size: 20),
                      ],
                    ),
                  ),
                ),

                const SizedBox(height: 20),
                
                // ── Stats Row ──
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Row(
                    children: [
                      _buildStatChip(Icons.warning_amber, _orange, '6 Active', 'Alerts'),
                      const SizedBox(width: 10),
                      _buildStatChip(Icons.people, const Color(0xFF3B82F6), '14 Reports', 'Today', onTap: _openReportsSheet),
                      const SizedBox(width: 10),
                      _buildStatChip(Icons.shield, const Color(0xFF22C55E), '3 Zones', 'At Risk'),
                    ],
                  ),
                ),

                const SizedBox(height: 20),

                // ── Incidents Near You Header ──
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Incidents Near You',
                        style: TextStyle(color: _navy, fontSize: 16, fontWeight: FontWeight.bold),
                      ),
                      TextButton(
                        onPressed: () {},
                        style: TextButton.styleFrom(
                          minimumSize: Size.zero,
                          padding: EdgeInsets.zero,
                          tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                        ),
                        child: const Text('See All', style: TextStyle(color: _orange, fontSize: 13)),
                      ),
                    ],
                  ),
                ),
                
                const SizedBox(height: 10),

                // ── Incidents List ──
                ListView.separated(
                  physics: const NeverScrollableScrollPhysics(),
                  shrinkWrap: true,
                  padding: const EdgeInsets.only(bottom: 20),
                  itemCount: _hardcodedIncidents.length,
                  separatorBuilder: (context, index) => const SizedBox(height: 14),
                  itemBuilder: (context, index) {
                    return _buildIncidentCard(_hardcodedIncidents[index]);
                  },
                ),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: _buildBottomNav(bottomPadding),
    );
  }

  Widget _buildStatChip(IconData icon, Color iconColor, String title, String subtitle, {VoidCallback? onTap}) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.07),
                blurRadius: 6,
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(icon, color: iconColor, size: 18),
              const SizedBox(height: 6),
              Text(title, style: const TextStyle(color: _navy, fontSize: 13, fontWeight: FontWeight.bold)),
              Text(subtitle, style: const TextStyle(color: _grey, fontSize: 11)),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildIncidentCard(Map<String, dynamic> data) {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      clipBehavior: Clip.hardEdge,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.08),
            blurRadius: 10,
          ),
        ],
      ),
      child: Column(
        children: [
          // Top Real Picture Preview
          SizedBox(
            height: 150,
            width: double.infinity,
            child: Stack(
              fit: StackFit.expand,
              children: [
                Image.asset(data['image'] ?? 'assets/images/flood.png', fit: BoxFit.cover),
                Container(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [
                        Colors.black.withValues(alpha: 0.5),
                        Colors.transparent,
                        Colors.black.withValues(alpha: 0.5),
                      ],
                      stops: const [0.0, 0.5, 1.0],
                    ),
                  ),
                ),
                Positioned(
                  top: 10,
                  left: 10,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    decoration: BoxDecoration(
                      color: Colors.black.withValues(alpha: 0.45),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.location_on, color: Colors.white, size: 12),
                        const SizedBox(width: 4),
                        Text(
                          data['location'],
                          style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold),
                        ),
                      ],
                    ),
                  ),
                ),
                Positioned(
                  top: 10,
                  right: 10,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: data['color'].withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(color: data['color'].withValues(alpha: 0.2)),
                    ),
                    child: Text(
                      data['severity'],
                      style: TextStyle(
                        color: data['color'],
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 0.5,
                      ),
                    ),
                  ),
                ),
                Positioned(
                  bottom: 10,
                  right: 10,
                  child: ElevatedButton(
                    onPressed: () => _onNavTapped(1), // Go to map
                    style: ElevatedButton.styleFrom(
                      backgroundColor: _orange,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      minimumSize: Size.zero,
                      tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.open_in_full, size: 13),
                        SizedBox(width: 4),
                        Text('Full Map', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
          
          // Bottom Details Section
          Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              children: [
                Row(
                  children: [
                    Container(
                      width: 38,
                      height: 38,
                      decoration: BoxDecoration(
                        color: data['color'].withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Icon(data['icon'], color: data['color'], size: 20),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(data['type'], style: const TextStyle(color: _navy, fontSize: 14, fontWeight: FontWeight.bold)),
                          const SizedBox(height: 3),
                          Text(
                            data['desc'],
                            style: const TextStyle(color: _grey, fontSize: 12),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    const Icon(Icons.access_time, size: 13, color: _grey),
                    Text(' ${data['time']}', style: const TextStyle(color: _grey, fontSize: 12)),
                    const SizedBox(width: 14),
                    const Icon(Icons.location_on, size: 13, color: _grey),
                    Text(' ${data['distance']}', style: const TextStyle(color: _grey, fontSize: 12)),
                    const Spacer(),
                    const Text('Tap for details', style: TextStyle(color: _orange, fontSize: 11)),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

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
