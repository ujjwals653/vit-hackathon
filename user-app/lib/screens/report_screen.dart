import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../services/community_report_service.dart';
import 'result_screen.dart';

class ReportScreen extends StatefulWidget {
  const ReportScreen({Key? key}) : super(key: key);

  @override
  State<ReportScreen> createState() => _ReportScreenState();
}

class _ReportScreenState extends State<ReportScreen> {
  final _formKey = GlobalKey<FormState>();
  String? _selectedType;
  final _locationController = TextEditingController();
  final _detailsController = TextEditingController();
  bool _isSubmitting = false;

  XFile?     _pickedFile;
  Uint8List? _pickedBytes;   // platform-safe in-memory bytes for preview
  bool       _uploadingPhoto = false;
  String?    _uploadedPhotoUrl;

  /// Aligns with admin-dashboard `reports.incident_type` filters.
  static const Map<String, String> _typeMap = {
    'Medical Emergency': 'other',
    'Fire Incident': 'fire',
    'Traffic Accident': 'infrastructure',
    'Natural Disaster': 'flood',
    'Structural Collapse': 'infrastructure',
    'Other Hazardous Event': 'other',
  };

  final List<String> _emergencyTypes = [
    'Medical Emergency',
    'Fire Incident',
    'Traffic Accident',
    'Natural Disaster',
    'Structural Collapse',
    'Other Hazardous Event',
  ];

  static const double _defaultLat = 19.0760;
  static const double _defaultLng = 72.8777;

  void _showPhotoOptions() {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (_) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 40,
                height: 4,
                margin: const EdgeInsets.only(bottom: 12),
                decoration: BoxDecoration(
                  color: const Color(0xFFE2E8F0),
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Color(0xFFFFF7ED),
                  child: Icon(Icons.camera_alt_rounded, color: Color(0xFFF97316)),
                ),
                title: const Text('Take Photo', style: TextStyle(fontWeight: FontWeight.w600)),
                subtitle: const Text('Use your camera'),
                onTap: () {
                  Navigator.pop(context);
                  _pickImage(ImageSource.camera);
                },
              ),
              ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Color(0xFFF0F9FF),
                  child: Icon(Icons.photo_library_rounded, color: Color(0xFF3B82F6)),
                ),
                title: const Text('Choose from Gallery', style: TextStyle(fontWeight: FontWeight.w600)),
                subtitle: const Text('Pick an existing photo'),
                onTap: () {
                  Navigator.pop(context);
                  _pickImage(ImageSource.gallery);
                },
              ),
              if (_pickedFile != null)
                ListTile(
                  leading: const CircleAvatar(
                    backgroundColor: Color(0xFFFFF1F2),
                    child: Icon(Icons.delete_outline_rounded, color: Color(0xFFBE123C)),
                  ),
                  title: const Text('Remove Photo',
                      style: TextStyle(fontWeight: FontWeight.w600, color: Color(0xFFBE123C))),
                  onTap: () {
                    Navigator.pop(context);
                    setState(() {
                      _pickedFile = null;
                      _pickedBytes = null;
                      _uploadedPhotoUrl = null;
                    });
                  },
                ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _pickImage(ImageSource source) async {
    final picker = ImagePicker();
    final file = await picker.pickImage(
      source: source,
      imageQuality: 75,
      maxWidth: 1280,
    );
    if (file == null) return;

    // Read bytes immediately — XFile.readAsBytes() works on web AND mobile
    final bytes = await file.readAsBytes();

    setState(() {
      _pickedFile       = file;
      _pickedBytes      = bytes;
      _uploadedPhotoUrl = null;
      _uploadingPhoto   = true;
    });

    await _uploadToSupabase(file);
  }

  Future<void> _uploadToSupabase(XFile file) async {
    try {
      final url = await CommunityReportService.uploadPhoto(file);
      if (url == null) {
        if (mounted) {
          _showError(
              'Photo could not be uploaded (check Storage buckets: report-photos or incident-photos). You can still submit without a photo.');
        }
        setState(() {
          _pickedFile = null;
          _uploadedPhotoUrl = null;
        });
      } else {
        setState(() => _uploadedPhotoUrl = url);
      }
    } catch (e) {
      if (mounted) _showError('Photo upload failed: $e');
      setState(() { _pickedFile = null; _pickedBytes = null; });
    } finally {
      if (mounted) setState(() => _uploadingPhoto = false);
    }
  }

  Future<void> _submitReport() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;

    if (_uploadingPhoto) {
      _showError('Please wait for the photo to finish uploading.');
      return;
    }

    setState(() => _isSubmitting = true);

    final incidentType = _typeMap[_selectedType] ?? 'other';
    final address = _locationController.text.trim();
    final details = _detailsController.text.trim();
    final description = details.isNotEmpty
        ? '${_selectedType}: $details'
        : '${_selectedType} reported at $address';

    try {
      await CommunityReportService.insertReport(
        incidentType: incidentType,
        description: description,
        severity: 'high',
        lat: _defaultLat,
        lng: _defaultLng,
        address: address,
        photoUrl: _uploadedPhotoUrl,
      );

      if (!mounted) return;
      _showSuccess();
    } on PostgrestException catch (e) {
      if (!mounted) return;
      _showError(_friendlyDbError(e));
    } catch (e) {
      if (!mounted) return;
      _showError('Could not submit report: $e');
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  String _friendlyDbError(PostgrestException e) {
    final msg = e.message.toLowerCase();
    if (msg.contains('relation') && msg.contains('does not exist')) {
      return 'Database table "reports" is missing. Run supabase/reports.sql in your Supabase project.';
    }
    if (msg.contains('row-level security') || msg.contains('rls')) {
      return 'Permission denied (RLS). Allow insert on reports for anon in Supabase.';
    }
    return e.message;
  }

  void _showSuccess() {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: const Row(children: [
        Icon(Icons.check_circle, color: Colors.white),
        SizedBox(width: 12),
        Expanded(
            child: Text('Report sent to ResQNet. Dispatch reviewing.',
                style: TextStyle(fontWeight: FontWeight.bold))),
      ]),
      backgroundColor: const Color(0xFF10B981),
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      margin: const EdgeInsets.all(16),
      duration: const Duration(seconds: 3),
    ));

    Future.delayed(const Duration(milliseconds: 1200), () {
      if (!mounted) return;
      Navigator.pushReplacement(
        context,
        PageRouteBuilder(
          pageBuilder: (c, a, b) => const ResultScreen(),
          transitionsBuilder: (c, animation, b, child) =>
              FadeTransition(opacity: animation, child: child),
        ),
      );
    });
  }

  void _showError(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Row(children: [
        const Icon(Icons.error_outline, color: Colors.white),
        const SizedBox(width: 12),
        Expanded(child: Text(msg, style: const TextStyle(fontWeight: FontWeight.bold))),
      ]),
      backgroundColor: const Color(0xFFBE123C),
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      margin: const EdgeInsets.all(16),
    ));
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
        title: const Text('Report Emergency',
            style: TextStyle(color: Color(0xFF0F172A), fontWeight: FontWeight.bold)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: const BackButton(color: Color(0xFF0F172A)),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Incident Details',
                  style: TextStyle(
                      color: Color(0xFF0F172A),
                      fontSize: 28,
                      fontWeight: FontWeight.w900,
                      letterSpacing: -0.5)),
              const SizedBox(height: 8),
              const Text(
                'Your report goes to the live ResQNet board. Sign in is optional.',
                style: TextStyle(color: Color(0xFF64748B), height: 1.5),
              ),
              const SizedBox(height: 32),
              _sectionLabel('EMERGENCY TYPE'),
              const SizedBox(height: 8),
              DropdownButtonFormField<String>(
                value: _selectedType,
                decoration: _dropdownDecoration(Icons.warning_amber_rounded, const Color(0xFFF97316)),
                dropdownColor: Colors.white,
                hint: const Text('Select incident type'),
                icon: const Icon(Icons.keyboard_arrow_down_rounded, color: Color(0xFF64748B)),
                items: _emergencyTypes
                    .map((t) => DropdownMenuItem(
                          value: t,
                          child: Text(t,
                              style: const TextStyle(
                                  fontWeight: FontWeight.w600, color: Color(0xFF0F172A))),
                        ))
                    .toList(),
                validator: (v) => v == null ? 'Please select an emergency type' : null,
                onChanged: (v) => setState(() => _selectedType = v),
              ),
              const SizedBox(height: 24),
              _sectionLabel('EXACT LOCATION'),
              const SizedBox(height: 8),
              TextFormField(
                controller: _locationController,
                style: const TextStyle(color: Color(0xFF0F172A), fontWeight: FontWeight.w500),
                decoration: _textDecoration(
                    'e.g. Linking Road, Bandra West', Icons.my_location_rounded, const Color(0xFF3B82F6)),
                validator: (v) => (v == null || v.trim().isEmpty) ? 'Please enter the location' : null,
              ),
              const SizedBox(height: 24),
              _sectionLabel('ADDITIONAL DETAILS (OPTIONAL)'),
              const SizedBox(height: 8),
              TextFormField(
                controller: _detailsController,
                maxLines: 3,
                style: const TextStyle(color: Color(0xFF0F172A), fontWeight: FontWeight.w500),
                decoration: _textDecoration(
                    'Describe hazards, number of injured...', Icons.notes_rounded, const Color(0xFF64748B)),
              ),
              const SizedBox(height: 24),
              _sectionLabel('PHOTO EVIDENCE (OPTIONAL)'),
              const SizedBox(height: 8),
              _buildPhotoArea(),
              const SizedBox(height: 40),
              SizedBox(
                width: double.infinity,
                height: 60,
                child: ElevatedButton(
                  onPressed: (_isSubmitting || _uploadingPhoto) ? null : _submitReport,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFF97316),
                    disabledBackgroundColor: const Color(0xFFF97316).withOpacity(0.5),
                    elevation: 8,
                    shadowColor: const Color(0xFFF97316).withOpacity(0.4),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                  ),
                  child: (_isSubmitting || _uploadingPhoto)
                      ? const SizedBox(
                          width: 24,
                          height: 24,
                          child: CircularProgressIndicator(color: Colors.white, strokeWidth: 3))
                      : const Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                          Icon(Icons.campaign_rounded, size: 24, color: Colors.white),
                          SizedBox(width: 12),
                          Text('Submit Report',
                              style: TextStyle(
                                  fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
                        ]),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPhotoArea() {
    if (_uploadingPhoto) {
      return Container(
        height: 180,
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFFE2E8F0), width: 1.5),
        ),
        child: const Center(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            CircularProgressIndicator(color: Color(0xFFF97316), strokeWidth: 2.5),
            SizedBox(height: 12),
            Text('Uploading photo...', style: TextStyle(color: Color(0xFF64748B), fontWeight: FontWeight.w500)),
          ]),
        ),
      );
    }

    if (_pickedFile != null) {
      // Image.memory works on all platforms (web + mobile); no dart:io needed
      final Widget preview = _pickedBytes != null
          ? Image.memory(_pickedBytes!, width: double.infinity, height: 200, fit: BoxFit.cover)
          : (_uploadedPhotoUrl != null
              ? Image.network(_uploadedPhotoUrl!, width: double.infinity, height: 200, fit: BoxFit.cover)
              : Container(
                  width: double.infinity, height: 200,
                  color: const Color(0xFFF1F5F9),
                  child: const Center(child: Icon(Icons.image_rounded, size: 48, color: Color(0xFF94A3B8))),
                ));

      return GestureDetector(
        onTap: _showPhotoOptions,
        child: Stack(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: preview,
            ),
            if (_uploadedPhotoUrl != null)
              Positioned(
                top: 10,
                left: 10,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: const Color(0xFF10B981),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: const Row(mainAxisSize: MainAxisSize.min, children: [
                    Icon(Icons.cloud_done_rounded, color: Colors.white, size: 14),
                    SizedBox(width: 4),
                    Text('Uploaded', style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600)),
                  ]),
                ),
              ),
            Positioned(
              top: 10,
              right: 10,
              child: GestureDetector(
                onTap: _showPhotoOptions,
                child: Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: Colors.black.withOpacity(0.55),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Icon(Icons.edit_rounded, color: Colors.white, size: 18),
                ),
              ),
            ),
          ],
        ),
      );
    }

    return GestureDetector(
      onTap: _showPhotoOptions,
      child: Container(
        height: 160,
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFFE2E8F0), width: 1.5),
        ),
        child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: const BoxDecoration(
              color: Color(0xFFFFF7ED),
              shape: BoxShape.circle,
            ),
            child: const Icon(Icons.add_a_photo_rounded, color: Color(0xFFF97316), size: 28),
          ),
          const SizedBox(height: 12),
          const Text('Add Photo', style: TextStyle(color: Color(0xFF1E293B), fontWeight: FontWeight.w600, fontSize: 15)),
          const SizedBox(height: 4),
          const Text('Camera or Gallery', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 12)),
        ]),
      ),
    );
  }

  Widget _sectionLabel(String text) => Text(
        text,
        style: const TextStyle(
            color: Color(0xFF64748B), fontSize: 12, fontWeight: FontWeight.bold, letterSpacing: 1.0),
      );

  InputDecoration _dropdownDecoration(IconData icon, Color iconColor) => InputDecoration(
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
        enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(16), borderSide: const BorderSide(color: Color(0xFFF1F5F9))),
        focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(16),
            borderSide: const BorderSide(color: Color(0xFFF97316), width: 2)),
        prefixIcon: Icon(icon, color: iconColor),
      );

  InputDecoration _textDecoration(String hint, IconData icon, Color iconColor) => InputDecoration(
        filled: true,
        fillColor: Colors.white,
        hintText: hint,
        hintStyle: const TextStyle(color: Color(0xFF94A3B8)),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
        enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(16), borderSide: const BorderSide(color: Color(0xFFF1F5F9))),
        focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(16),
            borderSide: const BorderSide(color: Color(0xFFF97316), width: 2)),
        prefixIcon: Icon(icon, color: iconColor),
      );
}
