import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../widgets/report_incident_sheet.dart';
import 'home_map_screen.dart';
import 'discover_screen.dart';
import 'alerts_feed_screen.dart';

class AdviceScreen extends StatefulWidget {
  final String? autoOpenTopicType;
  const AdviceScreen({super.key, this.autoOpenTopicType});

  @override
  State<AdviceScreen> createState() => _AdviceScreenState();
}

class _AdviceScreenState extends State<AdviceScreen> {
  static const Color _navy = Color(0xFF1E293B);
  static const Color _orange = Color(0xFFF97316);
  static const Color _grey = Color(0xFF64748B);

  int _bottomNavIndex = 4;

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
    } else if (index == 3) {
      Navigator.pushReplacement(context, PageRouteBuilder(pageBuilder: (_, __, ___) => const AlertsFeedScreen(), transitionDuration: Duration.zero));
    } else {
      setState(() => _bottomNavIndex = index);
    }
  }

  @override
  void initState() {
    super.initState();
    SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
    ));

    if (widget.autoOpenTopicType != null) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        try {
          final topic = _adviceTopics.firstWhere((t) => t['type'] == widget.autoOpenTopicType);
          _openGuideSheet(context, topic);
        } catch (e) {
          final fallbackTopic = _adviceTopics.firstWhere((t) => t['type'] == 'Other', orElse: () => _adviceTopics.last);
          _openGuideSheet(context, fallbackTopic);
        }
      });
    }
  }

  // Hardcoded advice data
  final List<Map<String, dynamic>> _adviceTopics = [
    {
      'type': 'Flood',
      'title': 'Flood Safety Protocols',
      'desc': 'Learn how to protect your home and what to do during extreme urban flooding.',
      'icon': Icons.water,
      'color': const Color(0xFF3B82F6),
      'steps': [
        'Move immediately to higher ground or a higher floor.',
        'Do not walk, swim, or drive through flood waters. Just 6 inches of moving water can knock you down.',
        'Stay off bridges over fast-moving water.',
        'Turn off utilities at the main switches or valves if instructed to do so.',
        'Disconnect electrical appliances. Do not touch electrical equipment if you are wet or standing in water.'
      ]
    },
    {
      'type': 'Fire',
      'title': 'Fire Evacuation & Safety',
      'desc': 'Smoke inhalation prevention and safe exit strategies for urban fires.',
      'icon': Icons.local_fire_department,
      'color': const Color(0xFFEF4444),
      'steps': [
        'Crawl low under any smoke to your exit.',
        'Feel doors before opening; if hot, use an alternate escape route.',
        'If your clothes catch fire: Stop, Drop, and Roll.',
        'Never use elevators during a fire evacuation.',
        'Once outside, stay outside and call emergency services.'
      ]
    },
    {
      'type': 'Heatwave',
      'title': 'Heatwave Guidelines',
      'desc': 'Essential tips for staying hydrated and avoiding heatstroke during peak summer.',
      'icon': Icons.wb_sunny,
      'color': const Color(0xFFF97316),
      'steps': [
        'Drink plenty of water even if you do not feel thirsty.',
        'Stay in air-conditioned buildings as much as possible.',
        'Avoid direct sunlight and wear lightweight, light-colored clothing.',
        'Never leave children or pets alone in closed vehicles.',
        'Check on family, friends, and neighbors who do not have air conditioning.'
      ]
    },
    {
      'type': 'Road Block',
      'title': 'Traffic Incident Protocol',
      'desc': 'What to do during major pileups, road collapses, or roadblocks.',
      'icon': Icons.block,
      'color': const Color(0xFF8B5CF6),
      'steps': [
        'Stay inside your vehicle if you are on a busy highway.',
        'Turn on your hazard lights immediately.',
        'If leaving the vehicle, stand safely behind barriers off the road.',
        'Keep emergency supplies in your trunk.',
        'Do not try to move seriously injured persons.'
      ]
    },
    {
      'type': 'Building Collapse',
      'title': 'Building Collapse Survival',
      'desc': 'Trapped survival tactics, dust protection, and structural safety.',
      'icon': Icons.apartment,
      'color': const Color(0xFF64748B),
      'steps': [
        'Protect your head and neck with your arms or heavy objects.',
        'Cover your mouth with a piece of clothing to protect against dust inhalation.',
        'Tap on a pipe or wall rhythmically so rescuers can hear you.',
        'Do not light matches or lighters due to potential gas leaks.',
        'Shout only as a last resort to avoid inhaling dangerous dust.'
      ]
    },
    {
      'type': 'Power Outage',
      'title': 'Power Outage Survival',
      'desc': 'Food preservation, communication, and backup power strategies.',
      'icon': Icons.flash_off,
      'color': const Color(0xFFEAB308),
      'steps': [
        'Keep freezers and refrigerators closed. A full freezer keeps temperature for 48 hours.',
        'Use generators outdoors and at least 20 feet away from windows.',
        'Disconnect appliances and electronics to avoid damage from electrical surges.',
        'Have alternate plans for refrigerating medicines or using power-dependent medical devices.',
        'Use flashlights instead of candles to minimize fire hazards.'
      ]
    },
    {
      'type': 'Landslide',
      'title': 'Landslide Precautions',
      'desc': 'Spotting early warning signs and escaping mudslides or landslides.',
      'icon': Icons.terrain,
      'color': const Color(0xFF84CC16),
      'steps': [
        'Stay alert and awake. Listen for unusual sounds like trees cracking.',
        'Move away from the path of a landslide or mudflow as quickly as possible.',
        'Avoid river valleys and low-lying areas.',
        'If escape is not possible, curl into a tight ball and protect your head.',
        'Report broken utility lines and damaged roadways immediately.'
      ]
    },
    {
      'type': 'Other',
      'title': 'General Emergency Action',
      'desc': 'Universal procedures for unclassified or sudden emergencies.',
      'icon': Icons.more_horiz,
      'color': const Color(0xFF22C55E),
      'steps': [
        'Stay calm and assess the situation before acting.',
        'Call local emergency services if there is immediate danger to life.',
        'Move away from the source of the hazard.',
        'Follow instructions from local authorities or emergency broadcasts.',
        'Administer basic first aid if you are trained and it is safe to do so.'
      ]
    },
  ];

  void _openGuideSheet(BuildContext context, Map<String, dynamic> topic) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.6,
        maxChildSize: 0.9,
        minChildSize: 0.4,
        builder: (context, scrollController) => Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  margin: const EdgeInsets.only(top: 12, bottom: 20),
                  height: 4, width: 40,
                  decoration: BoxDecoration(color: const Color(0xFFE2E8F0), borderRadius: BorderRadius.circular(2)),
                ),
              ),
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: topic['color'].withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Icon(topic['icon'], color: topic['color'], size: 28),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Text(topic['title'], style: const TextStyle(color: _navy, fontSize: 20, fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              Expanded(
                child: ListView.separated(
                  controller: scrollController,
                  itemCount: (topic['steps'] as List<String>).length,
                  separatorBuilder: (_, __) => const SizedBox(height: 16),
                  itemBuilder: (context, index) {
                    return Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          margin: const EdgeInsets.only(top: 2),
                          padding: const EdgeInsets.all(6),
                          decoration: BoxDecoration(
                            color: topic['color'],
                            shape: BoxShape.circle,
                          ),
                          child: Text('${index + 1}', style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                        ),
                        const SizedBox(width: 16),
                        Expanded(child: Text(topic['steps'][index], style: const TextStyle(color: Color(0xFF374151), fontSize: 14, height: 1.5))),
                      ],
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
  Widget build(BuildContext context) {
    final bottomPadding = MediaQuery.of(context).padding.bottom;
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        centerTitle: false,
        title: const Text('Safety Advice', style: TextStyle(color: _navy, fontSize: 20, fontWeight: FontWeight.bold)),
      ),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: _adviceTopics.length,
        separatorBuilder: (context, index) => const SizedBox(height: 16),
        itemBuilder: (context, index) {
          final topic = _adviceTopics[index];
          return GestureDetector(
            onTap: () => _openGuideSheet(context, topic),
            child: Container(
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.05),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              padding: const EdgeInsets.all(16),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: topic['color'].withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Icon(topic['icon'], color: topic['color'], size: 24),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(topic['title'], style: const TextStyle(color: _navy, fontSize: 16, fontWeight: FontWeight.bold)),
                        const SizedBox(height: 6),
                        Text(topic['desc'], style: const TextStyle(color: _grey, fontSize: 13, height: 1.4)),
                        const SizedBox(height: 12),
                        const Text('Read Guide →', style: TextStyle(color: _orange, fontSize: 13, fontWeight: FontWeight.w600)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
      bottomNavigationBar: _buildBottomNav(bottomPadding),
    );
  }

  Widget _buildBottomNav(double bottomPadding) {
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
          const BottomNavigationBarItem(icon: Icon(Icons.notifications), label: 'Alerts'),
          const BottomNavigationBarItem(icon: Icon(Icons.health_and_safety), label: 'Advice'),
        ],
      ),
    );
  }
}
