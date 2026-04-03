import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../models/hospital.dart';
import '../data/hospitals.dart';
import '../utils/logic.dart';
import '../widgets/hospital_card.dart';
import '../widgets/loader.dart';

class Incident {
  final String id;
  final String type;
  final String location;
  final String severity;
  final String time;

  const Incident({required this.id, required this.type, required this.location, required this.severity, required this.time});
}

// Live simulated incident payload from the Citizen application submissions
final List<Incident> mockIncidents = [
  const Incident(id: 'INC-492', type: 'Traffic Collision', location: 'Western Express Highway, Goregaon', severity: 'Critical', time: 'Just now'),
  const Incident(id: 'INC-493', type: 'Industrial Fire', location: 'Sakinaka Industrial Belt', severity: 'High', time: '12 mins ago'),
  const Incident(id: 'INC-494', type: 'Structural Collapse', location: 'Kala Ghoda Heritage', severity: 'Medium', time: '1 hour ago'),
];

class AmbulanceDashboard extends StatefulWidget {
  const AmbulanceDashboard({Key? key}) : super(key: key);

  @override
  State<AmbulanceDashboard> createState() => _AmbulanceDashboardState();
}

class _AmbulanceDashboardState extends State<AmbulanceDashboard> {
  bool _isLoading = false;
  Hospital? _bestHospital;
  List<Hospital> _otherHospitals = [];
  Incident? _selectedIncident;

  @override
  void initState() {
    super.initState();
    // Default load all sorted by distance
    final available = getAvailableEmergencyHospitals(mockHospitals);
    _otherHospitals = sortHospitalsByDistance(available, ascending: true);
  }

  void _findBestHospital() {
    setState(() => _isLoading = true);
    
    // Simulate real dispatch radar scan computing beds + distances
    Future.delayed(const Duration(milliseconds: 1800), () {
      if (!mounted) return;
      
      final available = getAvailableEmergencyHospitals(mockHospitals);
      final sorted = sortHospitalsByDistance(available, ascending: true);

      setState(() {
        if (sorted.isNotEmpty) {
          _bestHospital = sorted.first;
          _otherHospitals = sorted.skip(1).toList();
        }
        _isLoading = false;
      });
    });
  }

  Future<void> _launchMaps(Hospital hospital) async {
    final url = Uri.parse('https://www.google.com/maps/dir/?api=1&destination=${hospital.location.lat},${hospital.location.lng}');
    if (!await launchUrl(url)) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Could not launch GPS routing')));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0F172A), 
      appBar: AppBar(
        title: const Text('UNIT 42 - DISPATCH', style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1.0, color: Colors.white)),
        backgroundColor: const Color(0xFF0F172A),
        elevation: 0,
        leading: _selectedIncident != null && !_isLoading && _bestHospital == null 
          ? IconButton(
              icon: const Icon(Icons.arrow_back, color: Colors.white),
              onPressed: () => setState(() => _selectedIncident = null),
            ) 
          : const BackButton(color: Colors.white),
      ),
      body: _isLoading 
        ? const Loader(message: 'Calculating optimal routing...')
        : Column(
            children: [
              // EMERGENCY BANNER (Crucial Wow Factor)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(vertical: 12),
                color: const Color(0xFFEF4444),
                child: const Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.warning_amber_rounded, color: Colors.white, size: 20),
                    SizedBox(width: 8),
                    Text(
                      'EMERGENCY MODE ACTIVE',
                      style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900, letterSpacing: 2.0, fontSize: 14),
                    ),
                  ],
                ),
              ),

              if (_selectedIncident == null) ...[
                // Stage 1: Showing Active Incident Priorities
                _buildIncidentList(),
              ] else ...[
                // Stage 2: Routing Phase after patient assignment
                _buildScannerInterface(),
              ],
            ],
          ),
    );
  }

  Widget _buildIncidentList() {
    return Expanded(
      child: SingleChildScrollView(
        physics: const BouncingScrollPhysics(),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Padding(
              padding: EdgeInsets.all(20.0),
              child: Text(
                'ACTIVE PATIENT INCIDENTS (AWAITING DISPATCH)',
                style: TextStyle(color: Color(0xFF94A3B8), fontSize: 12, fontWeight: FontWeight.w900, letterSpacing: 1.5),
              ),
            ),
            ListView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: mockIncidents.length,
              itemBuilder: (context, index) {
                final incident = mockIncidents[index];
                final isCritical = incident.severity == 'Critical';
                
                return GestureDetector(
                  onTap: () => setState(() => _selectedIncident = incident),
                  child: Container(
                    margin: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.05),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: Colors.white10),
                    ),
                    child: Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: isCritical ? const Color(0xFFEF4444).withOpacity(0.2) : const Color(0xFFF97316).withOpacity(0.2),
                            shape: BoxShape.circle,
                          ),
                          child: Icon(Icons.emergency_share_rounded, size: 28, color: isCritical ? const Color(0xFFEF4444) : const Color(0xFFF97316)),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(incident.type, style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
                              const SizedBox(height: 4),
                              Text('${incident.location} • ${incident.time}', style: const TextStyle(color: Color(0xFF94A3B8), fontSize: 13)),
                              const SizedBox(height: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                decoration: BoxDecoration(
                                  color: isCritical ? const Color(0xFFEF4444).withOpacity(0.2) : const Color(0xFFF97316).withOpacity(0.2),
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text('PRIORITY: ${incident.severity.toUpperCase()}', style: TextStyle(color: isCritical ? const Color(0xFFEF4444) : const Color(0xFFF97316), fontSize: 10, fontWeight: FontWeight.w900, letterSpacing: 0.5)),
                              ),
                            ],
                          ),
                        ),
                        const Icon(Icons.arrow_forward_ios_rounded, color: Colors.white30, size: 16),
                      ],
                    ),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildScannerInterface() {
    return Expanded(
      child: Column(
        children: [
          // Selected Location Header
          Padding(
            padding: const EdgeInsets.all(20.0),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(color: Colors.white.withOpacity(0.1), borderRadius: BorderRadius.circular(12)),
                  child: const Icon(Icons.my_location_rounded, color: Color(0xFF3B82F6)),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('ROUTING PATIENT FROM', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.0)),
                      const SizedBox(height: 4),
                      Text('${_selectedIncident!.location}', style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const Divider(color: Colors.white10, height: 1),

          // SCAN FOR BEST HOSPITAL BUTTON
          if (_bestHospital == null) ...[
            Padding(
              padding: const EdgeInsets.all(20.0),
              child: SizedBox(
                width: double.infinity,
                height: 60,
                child: ElevatedButton.icon(
                  onPressed: _findBestHospital,
                  icon: const Icon(Icons.radar_rounded, color: Colors.white),
                  label: const Text('SCAN FOR BEST HOSPITAL', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900, letterSpacing: 1.0, color: Colors.white)),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFF97316),
                    elevation: 8,
                    shadowColor: const Color(0xFFF97316).withOpacity(0.5),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                  ),
                ),
              ),
            ),
          ],

          // Results View
          Expanded(
            child: SingleChildScrollView(
              physics: const BouncingScrollPhysics(),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (_bestHospital != null) ...[
                    const Padding(
                      padding: EdgeInsets.symmetric(horizontal: 20.0, vertical: 8.0),
                      child: Text(
                        'OPTIMAL TARGET',
                        style: TextStyle(color: Color(0xFF10B981), fontSize: 12, fontWeight: FontWeight.w900, letterSpacing: 2.0),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 4.0),
                      child: HospitalCard(hospital: _bestHospital!, onTap: () {}, isBest: true),
                    ),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 8.0),
                      child: SizedBox(
                        width: double.infinity,
                        height: 56,
                        child: ElevatedButton.icon(
                          onPressed: () => _launchMaps(_bestHospital!),
                          icon: const Icon(Icons.navigation_rounded, color: Colors.white),
                          label: const Text('INITIATE ROUTE', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900, letterSpacing: 1.5, color: Colors.white)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFF3B82F6),
                            elevation: 8,
                            shadowColor: const Color(0xFF3B82F6).withOpacity(0.5),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 24),

                    // Rest of hospitals
                    const Padding(
                      padding: EdgeInsets.symmetric(horizontal: 20.0, vertical: 12.0),
                      child: Text(
                        'NEARBY NETWORK',
                        style: TextStyle(color: Color(0xFF64748B), fontSize: 12, fontWeight: FontWeight.w900, letterSpacing: 1.5),
                      ),
                    ),
                    
                    ListView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: _otherHospitals.length,
                      itemBuilder: (context, index) {
                        return Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 4.0),
                          child: Theme(
                            data: ThemeData(brightness: Brightness.dark),
                            child: HospitalCard(hospital: _otherHospitals[index], onTap: () {}, isBest: false)
                          ),
                        );
                      },
                    ),
                    const SizedBox(height: 40),
                  ],
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
