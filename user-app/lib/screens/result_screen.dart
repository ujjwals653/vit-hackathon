import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../models/hospital.dart';
import '../data/hospitals.dart';
import '../utils/logic.dart';
import '../widgets/hospital_card.dart';
import '../widgets/loader.dart';

class ResultScreen extends StatefulWidget {
  const ResultScreen({Key? key}) : super(key: key);

  @override
  State<ResultScreen> createState() => _ResultScreenState();
}

class _ResultScreenState extends State<ResultScreen> {
  bool _isLoading = true;
  Hospital? _bestHospital;
  List<Hospital> _alternatives = [];

  @override
  void initState() {
    super.initState();
    _processEmergencyRequest();
  }

  void _processEmergencyRequest() {
    // 7. Add a slight delay before showing results to simulate real-time processing
    Future.delayed(const Duration(milliseconds: 1800), () {
      if (!mounted) return;

      // 6. Logic: filter available beds, sort nearest distance
      final available = getAvailableEmergencyHospitals(mockHospitals);
      final sorted = sortHospitalsByDistance(available, ascending: true);

      setState(() {
        if (sorted.isNotEmpty) {
          _bestHospital = sorted.first;
          _alternatives = sorted.skip(1).toList(); // The rest
        }
        _isLoading = false;
      });
    });
  }

  Future<void> _launchMaps(Hospital hospital) async {
    final url = Uri.parse('https://www.google.com/maps/dir/?api=1&destination=${hospital.location.lat},${hospital.location.lng}');
    if (!await launchUrl(url)) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Could not launch maps')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: const BackButton(color: Color(0xFF0F172A)),
        title: const Text('Triage Results', style: TextStyle(color: Color(0xFF0F172A), fontWeight: FontWeight.bold)),
      ),
      body: _isLoading 
        ? const Loader() // Shows 'Finding best hospital...'
        : _bestHospital == null
          ? _buildEmptyState()
          : _buildResults(),
    );
  }

  Widget _buildResults() {
    return SingleChildScrollView(
      physics: const BouncingScrollPhysics(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
            child: const Text(
              'Optimal Emergency Route',
              style: TextStyle(
                color: Color(0xFF0F172A),
                fontSize: 22,
                fontWeight: FontWeight.w900,
                letterSpacing: -0.5,
              ),
            ),
          ),
          
          // Best Hospital Card
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: HospitalCard(
              hospital: _bestHospital!,
              onTap: () {},
              isBest: true,
            ),
          ),

          // 5. Navigation Button below best hospital
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 36.0, vertical: 8.0),
            child: SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton.icon(
                onPressed: () => _launchMaps(_bestHospital!),
                icon: const Icon(Icons.navigation_rounded, size: 20),
                label: const Text(
                  'Navigate Now',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, letterSpacing: 0.5),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFF97316),
                  shadowColor: const Color(0xFFF97316).withOpacity(0.5),
                  elevation: 6,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                ),
              ),
            ),
          ),

          const SizedBox(height: 32),

          // 9. Alternative Hospitals Header
          if (_alternatives.isNotEmpty) ...[
            const Padding(
              padding: EdgeInsets.symmetric(horizontal: 24.0, vertical: 8.0),
              child: Text(
                'ALTERNATIVE FACILITIES',
                style: TextStyle(
                  color: Color(0xFF64748B),
                  fontSize: 12,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 1.5,
                ),
              ),
            ),
            
            // List of alternatives
            ListView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: _alternatives.length,
              itemBuilder: (context, index) {
                return HospitalCard(
                  hospital: _alternatives[index],
                  onTap: () {},
                  isBest: false,
                );
              },
            ),
            const SizedBox(height: 40),
          ],
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return const Center(
      child: Padding(
        padding: EdgeInsets.all(32.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.warning_amber_rounded, size: 64, color: Color(0xFF94A3B8)),
            SizedBox(height: 24),
            Text(
              'No Available Facilities',
              style: TextStyle(color: Color(0xFF0F172A), fontSize: 20, fontWeight: FontWeight.bold),
            ),
            SizedBox(height: 8),
            Text(
              'Currently, no emergency facilities in your network have intake availability.',
              textAlign: TextAlign.center,
              style: TextStyle(color: Color(0xFF64748B), height: 1.5),
            ),
          ],
        ),
      ),
    );
  }
}
