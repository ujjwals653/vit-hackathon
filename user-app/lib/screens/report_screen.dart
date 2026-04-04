import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:supabase_flutter/supabase_flutter.dart';
import 'result_screen.dart';

class ReportScreen extends StatefulWidget {
  const ReportScreen({Key? key}) : super(key: key);

  @override
  State<ReportScreen> createState() => _ReportScreenState();
}

class _ReportScreenState extends State<ReportScreen> {
  final _formKey = GlobalKey<FormState>();
  String? _selectedType;
  final TextEditingController _locationController = TextEditingController();
  final TextEditingController _detailsController = TextEditingController();
  bool _isSubmitting = false;

  // Backend base URL — update if deploying remotely
  static const String _backendUrl = 'http://10.0.2.2:8000'; // Android emulator → localhost

  // Maps UI labels to backend IncidentType enum values
  static const Map<String, String> _typeMap = {
    'Medical Emergency':      'air_quality',   // closest match; you can extend the enum
    'Fire Incident':          'fire',
    'Traffic Accident':       'power_outage',  // closest; extend enum as needed
    'Natural Disaster':       'flood',
    'Structural Collapse':    'building_collapse',
    'Other Hazardous Event':  'air_quality',
  };

  final List<String> _emergencyTypes = [
    'Medical Emergency',
    'Fire Incident',
    'Traffic Accident',
    'Natural Disaster',
    'Structural Collapse',
    'Other Hazardous Event',
  ];

  Future<void> _submitReport() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;

    setState(() => _isSubmitting = true);

    final user = Supabase.instance.client.auth.currentUser;
    if (user == null) {
      _showError('You must be logged in to submit a report.');
      setState(() => _isSubmitting = false);
      return;
    }

    final incidentType = _typeMap[_selectedType] ?? 'air_quality';
    final description  = _detailsController.text.trim().isNotEmpty
        ? '${_selectedType ?? ''}: ${_detailsController.text.trim()} @ ${_locationController.text.trim()}'
        : '${_selectedType ?? ''} @ ${_locationController.text.trim()}';

    // Use Mumbai city center coords as fallback (no GPS permission needed for demo)
    const double lat = 19.0760;
    const double lng = 72.8777;

    try {
      final response = await http.post(
        Uri.parse('$_backendUrl/incidents/?user_id=${user.id}'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'type':        incidentType,
          'description': description,
          'latitude':    lat,
          'longitude':   lng,
        }),
      ).timeout(const Duration(seconds: 12));

      if (!mounted) return;

      if (response.statusCode == 201 || response.statusCode == 200) {
        _showSuccess();
      } else {
        _showError('Server error (${response.statusCode}). Try again.');
      }
    } catch (e) {
      if (!mounted) return;
      _showError('Could not reach server. Check your connection.');
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  void _showSuccess() {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: const Row(
          children: [
            Icon(Icons.check_circle, color: Colors.white),
            SizedBox(width: 12),
            Expanded(
              child: Text(
                'Emergency reported! Dispatching units.',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
          ],
        ),
        backgroundColor: const Color(0xFF10B981),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        margin: const EdgeInsets.all(16),
        duration: const Duration(seconds: 3),
      ),
    );

    Future.delayed(const Duration(milliseconds: 1200), () {
      if (!mounted) return;
      Navigator.pushReplacement(
        context,
        PageRouteBuilder(
          pageBuilder: (context, a, b) => const ResultScreen(),
          transitionsBuilder: (context, animation, b, child) =>
              FadeTransition(opacity: animation, child: child),
        ),
      );
    });
  }

  void _showError(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            const Icon(Icons.error_outline, color: Colors.white),
            const SizedBox(width: 12),
            Expanded(child: Text(msg, style: const TextStyle(fontWeight: FontWeight.bold))),
          ],
        ),
        backgroundColor: const Color(0xFFBE123C),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        margin: const EdgeInsets.all(16),
      ),
    );
  }

  @override
  void dispose() {
    _locationController.dispose();
    _detailsController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        title: const Text(
          'Report Emergency',
          style: TextStyle(color: Color(0xFF0F172A), fontWeight: FontWeight.bold),
        ),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: const BackButton(color: Color(0xFF0F172A)),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Incident Details',
                style: TextStyle(
                  color: Color(0xFF0F172A),
                  fontSize: 28,
                  fontWeight: FontWeight.w900,
                  letterSpacing: -0.5,
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'Please provide accurate details so our dispatchers can coordinate the appropriate units immediately.',
                style: TextStyle(color: Color(0xFF64748B), height: 1.5),
              ),
              const SizedBox(height: 32),

              // Emergency Type
              const Text(
                'EMERGENCY TYPE',
                style: TextStyle(
                  color: Color(0xFF64748B),
                  fontSize: 12,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1.0,
                ),
              ),
              const SizedBox(height: 8),
              DropdownButtonFormField<String>(
                value: _selectedType,
                decoration: InputDecoration(
                  filled: true,
                  fillColor: Colors.white,
                  contentPadding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide: BorderSide.none,
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide: const BorderSide(color: Color(0xFFF1F5F9)),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide:
                        const BorderSide(color: Color(0xFFF97316), width: 2),
                  ),
                  prefixIcon: const Icon(Icons.warning_amber_rounded,
                      color: Color(0xFFF97316)),
                ),
                dropdownColor: Colors.white,
                hint: const Text('Select incident type'),
                icon: const Icon(Icons.keyboard_arrow_down_rounded,
                    color: Color(0xFF64748B)),
                items: _emergencyTypes
                    .map((type) => DropdownMenuItem(
                          value: type,
                          child: Text(
                            type,
                            style: const TextStyle(
                              fontWeight: FontWeight.w600,
                              color: Color(0xFF0F172A),
                            ),
                          ),
                        ))
                    .toList(),
                validator: (value) =>
                    value == null ? 'Please select an emergency type' : null,
                onChanged: (val) => setState(() => _selectedType = val),
              ),
              const SizedBox(height: 24),

              // Location Input
              const Text(
                'EXACT LOCATION',
                style: TextStyle(
                  color: Color(0xFF64748B),
                  fontSize: 12,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1.0,
                ),
              ),
              const SizedBox(height: 8),
              TextFormField(
                controller: _locationController,
                style: const TextStyle(
                  color: Color(0xFF0F172A),
                  fontWeight: FontWeight.w500,
                ),
                decoration: InputDecoration(
                  filled: true,
                  fillColor: Colors.white,
                  hintText: 'e.g. Linking Road, Bandra West',
                  hintStyle: const TextStyle(color: Color(0xFF94A3B8)),
                  contentPadding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide: BorderSide.none,
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide: const BorderSide(color: Color(0xFFF1F5F9)),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide:
                        const BorderSide(color: Color(0xFFF97316), width: 2),
                  ),
                  prefixIcon: const Icon(Icons.my_location_rounded,
                      color: Color(0xFF3B82F6)),
                ),
                validator: (value) =>
                    value == null || value.trim().isEmpty
                        ? 'Please enter the location'
                        : null,
              ),
              const SizedBox(height: 24),

              // Details
              const Text(
                'ADDITIONAL DETAILS (OPTIONAL)',
                style: TextStyle(
                  color: Color(0xFF64748B),
                  fontSize: 12,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1.0,
                ),
              ),
              const SizedBox(height: 8),
              TextFormField(
                controller: _detailsController,
                maxLines: 4,
                style: const TextStyle(
                  color: Color(0xFF0F172A),
                  fontWeight: FontWeight.w500,
                ),
                decoration: InputDecoration(
                  filled: true,
                  fillColor: Colors.white,
                  hintText: 'Describe hazards, number of injured...',
                  hintStyle: const TextStyle(color: Color(0xFF94A3B8)),
                  contentPadding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide: BorderSide.none,
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide: const BorderSide(color: Color(0xFFF1F5F9)),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide:
                        const BorderSide(color: Color(0xFFF97316), width: 2),
                  ),
                ),
              ),
              const SizedBox(height: 48),

              // Submit Button
              SizedBox(
                width: double.infinity,
                height: 60,
                child: ElevatedButton(
                  onPressed: _isSubmitting ? null : _submitReport,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFF97316),
                    disabledBackgroundColor:
                        const Color(0xFFF97316).withOpacity(0.6),
                    shadowColor: const Color(0xFFF97316).withOpacity(0.4),
                    elevation: _isSubmitting ? 0 : 8,
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(20)),
                  ),
                  child: _isSubmitting
                      ? const SizedBox(
                          width: 24,
                          height: 24,
                          child: CircularProgressIndicator(
                              color: Colors.white, strokeWidth: 3),
                        )
                      : const Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.campaign_rounded,
                                size: 24, color: Colors.white),
                            SizedBox(width: 12),
                            Text(
                              'Submit Report',
                              style: TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.bold,
                                letterSpacing: 0.5,
                                color: Colors.white,
                              ),
                            ),
                          ],
                        ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
