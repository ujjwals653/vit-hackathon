import 'dart:math';
import 'dart:typed_data';
import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../services/community_report_service.dart';

class ReportIncidentSheet extends StatefulWidget {
  const ReportIncidentSheet({super.key});

  @override
  State<ReportIncidentSheet> createState() => _ReportIncidentSheetState();
}

class _ReportIncidentSheetState extends State<ReportIncidentSheet> {
  static const Color _navy = Color(0xFF1E293B);
  static const Color _orange = Color(0xFFF97316);
  static const Color _grey = Color(0xFF64748B);
  static const Color _lightGrey = Color(0xFFE2E8F0);
  static const Color _lightOrange = Color(0xFFFFF7ED);
  static const Color _green = Color(0xFF22C55E);
  static const Color _red = Color(0xFFBE123C);

  static const String _address = 'Andheri East, Mumbai';
  static const double _lat = 19.1136;
  static const double _lng = 72.8697;

  String? _selectedType;
  final _detailsController = TextEditingController();

  XFile? _pickedFile;
  Uint8List? _pickedBytes;
  bool _uploadingPhoto = false;
  String? _uploadedPhotoUrl;
  bool _submitting = false;

  final List<Map<String, dynamic>> _incidentTypes = [
    {'label': 'Flood', 'icon': Icons.water},
    {'label': 'Fire', 'icon': Icons.local_fire_department},
    {'label': 'Heatwave', 'icon': Icons.wb_sunny},
    {'label': 'Road Block', 'icon': Icons.block},
    {'label': 'Building Collapse', 'icon': Icons.apartment},
    {'label': 'Power Outage', 'icon': Icons.flash_off},
    {'label': 'Landslide', 'icon': Icons.terrain},
    {'label': 'Other', 'icon': Icons.more_horiz},
  ];

  /// Matches admin-dashboard `reports` / Kanban filters.
  static const Map<String, String> _typeToDb = {
    'Flood': 'flood',
    'Fire': 'fire',
    'Heatwave': 'heatwave',
    'Road Block': 'infrastructure',
    'Building Collapse': 'infrastructure',
    'Power Outage': 'infrastructure',
    'Landslide': 'flood',
    'Other': 'other',
  };

  @override
  void dispose() {
    _detailsController.dispose();
    super.dispose();
  }

  void _showPhotoOptions() {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (ctx) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.camera_alt, color: _navy),
              title: const Text('Camera', style: TextStyle(color: _navy)),
              onTap: () {
                Navigator.pop(ctx);
                _pickImage(ImageSource.camera);
              },
            ),
            ListTile(
              leading: const Icon(Icons.photo_library, color: _navy),
              title: const Text('Gallery', style: TextStyle(color: _navy)),
              onTap: () {
                Navigator.pop(ctx);
                _pickImage(ImageSource.gallery);
              },
            ),
            if (_pickedFile != null)
              ListTile(
                leading: const Icon(Icons.delete_outline, color: _red),
                title: const Text('Remove photo', style: TextStyle(color: _red)),
                onTap: () {
                  Navigator.pop(ctx);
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
    );
  }

  Future<void> _pickImage(ImageSource source) async {
    final picker = ImagePicker();
    final file = await picker.pickImage(source: source, imageQuality: 75, maxWidth: 1280);
    if (file == null) return;

    final bytes = await file.readAsBytes();
    setState(() {
      _pickedFile = file;
      _pickedBytes = bytes;
      _uploadedPhotoUrl = null;
      _uploadingPhoto = true;
    });

    try {
      final url = await CommunityReportService.uploadPhoto(file);
      if (!mounted) return;
      if (url == null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: const Text('Photo upload skipped (check Storage buckets). Submit without photo.'),
            backgroundColor: _grey,
            behavior: SnackBarBehavior.floating,
          ),
        );
        setState(() {
          _pickedFile = null;
          _pickedBytes = null;
        });
      } else {
        setState(() => _uploadedPhotoUrl = url);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Upload failed: $e'), backgroundColor: _red),
        );
        setState(() {
          _pickedFile = null;
          _pickedBytes = null;
        });
      }
    } finally {
      if (mounted) setState(() => _uploadingPhoto = false);
    }
  }

  String _friendlyDbError(PostgrestException e) =>
      CommunityReportService.friendlyReportsError(e);

  Future<void> _submitReport() async {
    if (_selectedType == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Choose an incident type'),
          backgroundColor: _red,
          behavior: SnackBarBehavior.floating,
        ),
      );
      return;
    }

    if (_uploadingPhoto) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Wait for photo upload to finish')),
      );
      return;
    }

    setState(() => _submitting = true);

    final label = _selectedType!;
    final incidentType = _typeToDb[label] ?? 'other';
    final extra = _detailsController.text.trim();
    final description = extra.isNotEmpty ? '$label: $extra' : 'Community report: $label at $_address';

    try {
      await CommunityReportService.insertReport(
        incidentType: incidentType,
        description: description,
        severity: 'moderate',
        lat: _lat,
        lng: _lng,
        address: _address,
        photoUrl: _uploadedPhotoUrl,
      );

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Report sent to ResQNet'),
          backgroundColor: _green,
          behavior: SnackBarBehavior.floating,
        ),
      );
      Navigator.pop(context, true);
    } on PostgrestException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(_friendlyDbError(e)),
            backgroundColor: _red,
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Submit failed: $e'), backgroundColor: _red),
        );
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  Widget _buildSectionLabel(String text) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Text(
        text,
        style: const TextStyle(
          color: _grey,
          fontSize: 11,
          fontWeight: FontWeight.w700,
          letterSpacing: 1.2,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final mq = MediaQuery.of(context);
    // isScrollControlled bottom sheets need a bounded height or the action bar can
    // end up with zero size / off-screen (submit appears "dead").
    final sheetHeight = mq.size.height * 0.92;

    return Padding(
      padding: EdgeInsets.only(bottom: mq.viewInsets.bottom),
      child: SizedBox(
        height: sheetHeight,
        child: DraggableScrollableSheet(
          initialChildSize: 0.65,
          minChildSize: 0.45,
          maxChildSize: 1.0,
          expand: false,
          builder: (context, scrollController) {
            return Container(
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
              ),
              child: Column(
                children: [
                  Container(
                    margin: const EdgeInsets.only(top: 12, bottom: 16),
                    height: 4,
                    width: 40,
                    decoration: BoxDecoration(
                      color: _lightGrey,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                  Expanded(
                    child: ListView(
                      controller: scrollController,
                      padding: const EdgeInsets.symmetric(horizontal: 24),
                      children: [
                    const Text(
                      'Report Incident',
                      style: TextStyle(
                        color: _navy,
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Synced to admin Community reports',
                      style: TextStyle(color: _grey, fontSize: 13),
                    ),
                    const SizedBox(height: 24),
                    _buildSectionLabel('INCIDENT TYPE'),
                    GridView.builder(
                      physics: const NeverScrollableScrollPhysics(),
                      shrinkWrap: true,
                      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: 4,
                        crossAxisSpacing: 12,
                        mainAxisSpacing: 12,
                        childAspectRatio: 0.85,
                      ),
                      itemCount: _incidentTypes.length,
                      itemBuilder: (context, index) {
                        final type = _incidentTypes[index];
                        final label = type['label'] as String;
                        final isSelected = _selectedType == label;

                        return GestureDetector(
                          behavior: HitTestBehavior.opaque,
                          onTap: () => setState(() => _selectedType = label),
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 200),
                            decoration: BoxDecoration(
                              color: isSelected ? _lightOrange : Colors.white,
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: isSelected ? _orange : _lightGrey,
                                width: 1.5,
                              ),
                            ),
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(
                                  type['icon'] as IconData,
                                  color: _orange,
                                  size: 28,
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  label,
                                  textAlign: TextAlign.center,
                                  style: const TextStyle(
                                    color: _navy,
                                    fontSize: 10,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                    const SizedBox(height: 24),
                    _buildSectionLabel('PHOTO (OPTIONAL)'),
                    GestureDetector(
                      onTap: _uploadingPhoto ? null : _showPhotoOptions,
                      child: CustomPaint(
                        painter: _DashedBorderPainter(color: _grey),
                        child: Container(
                          height: _pickedBytes != null ? 140 : 90,
                          alignment: Alignment.center,
                          child: _uploadingPhoto
                              ? const Padding(
                                  padding: EdgeInsets.all(16),
                                  child: CircularProgressIndicator(color: _orange, strokeWidth: 2),
                                )
                              : _pickedBytes != null
                                  ? ClipRRect(
                                      borderRadius: BorderRadius.circular(12),
                                      child: Image.memory(
                                        _pickedBytes!,
                                        height: 120,
                                        width: double.infinity,
                                        fit: BoxFit.cover,
                                      ),
                                    )
                                  : const Column(
                                      mainAxisAlignment: MainAxisAlignment.center,
                                      children: [
                                        Icon(Icons.camera_alt, color: _orange),
                                        SizedBox(height: 8),
                                        Text('Tap to add photo', style: TextStyle(color: _grey)),
                                      ],
                                    ),
                        ),
                      ),
                    ),
                    if (_uploadedPhotoUrl != null)
                      const Padding(
                        padding: EdgeInsets.only(top: 8),
                        child: Text('Photo uploaded ✓', style: TextStyle(color: _green, fontSize: 12, fontWeight: FontWeight.w600)),
                      ),
                    const SizedBox(height: 24),
                    _buildSectionLabel('ADDITIONAL DETAILS (OPTIONAL)'),
                    TextField(
                      controller: _detailsController,
                      maxLines: 3,
                      style: const TextStyle(color: _navy),
                      decoration: InputDecoration(
                        hintText: 'Describe what you see... (optional)',
                        hintStyle: const TextStyle(color: _grey),
                        filled: true,
                        fillColor: Colors.white,
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(color: _lightGrey, width: 1.5),
                        ),
                        focusedBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(color: _orange, width: 1.5),
                        ),
                        contentPadding: const EdgeInsets.all(16),
                      ),
                    ),
                    const SizedBox(height: 24),
                    _buildSectionLabel('LOCATION'),
                    Container(
                      height: 50,
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF1F5F9),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.location_on, color: _orange, size: 20),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              _address,
                              style: const TextStyle(color: _navy, fontWeight: FontWeight.w600),
                            ),
                          ),
                          const Text(
                            'Reference',
                            style: TextStyle(
                              color: _green,
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 12),
                    Container(
                      height: 80,
                      decoration: BoxDecoration(
                        color: _lightGrey,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      alignment: Alignment.center,
                      child: const Icon(Icons.map_outlined, color: Colors.white, size: 32),
                    ),
                    const SizedBox(height: 32),
                      ],
                    ),
                  ),
                  SafeArea(
                    top: false,
                    minimum: const EdgeInsets.fromLTRB(16, 0, 16, 12),
                    child: SizedBox(
                      width: double.infinity,
                      height: 54,
                      child: Material(
                        color: _orange,
                        borderRadius: BorderRadius.circular(16),
                        elevation: 2,
                        child: InkWell(
                          borderRadius: BorderRadius.circular(16),
                          onTap: (_submitting || _uploadingPhoto) ? null : () => _submitReport(),
                          child: Center(
                            child: _submitting
                                ? const SizedBox(
                                    width: 22,
                                    height: 22,
                                    child: CircularProgressIndicator(
                                        strokeWidth: 2.5, color: Colors.white),
                                  )
                                : const Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(Icons.send, size: 20, color: Colors.white),
                                      SizedBox(width: 10),
                                      Text(
                                        'Submit Report',
                                        style: TextStyle(
                                          fontSize: 16,
                                          fontWeight: FontWeight.w700,
                                          color: Colors.white,
                                        ),
                                      ),
                                    ],
                                  ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}

class _DashedBorderPainter extends CustomPainter {
  final Color color;

  _DashedBorderPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..style = PaintingStyle.stroke;

    final path = Path()
      ..addRRect(RRect.fromRectAndRadius(
        Rect.fromLTWH(0, 0, size.width, size.height),
        const Radius.circular(12),
      ));

    const dashWidth = 6.0;
    const dashSpace = 4.0;
    var distance = 0.0;

    for (final PathMetric pathMetric in path.computeMetrics()) {
      while (distance < pathMetric.length) {
        final length = min(dashWidth, pathMetric.length - distance);
        final extractPath = pathMetric.extractPath(distance, distance + length);
        canvas.drawPath(extractPath, paint);
        distance += dashWidth + dashSpace;
      }
      distance = 0.0;
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
