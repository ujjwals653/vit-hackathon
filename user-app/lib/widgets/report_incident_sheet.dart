import 'dart:math';
import 'dart:ui';
import 'package:flutter/material.dart';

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

  String? _selectedType;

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

  void _showPhotoOptions() {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (context) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.camera_alt, color: _navy),
              title: const Text('Camera', style: TextStyle(color: _navy)),
              onTap: () => Navigator.pop(context),
            ),
            ListTile(
              leading: const Icon(Icons.photo_library, color: _navy),
              title: const Text('Gallery', style: TextStyle(color: _navy)),
              onTap: () => Navigator.pop(context),
            ),
          ],
        ),
      ),
    );
  }

  void _submitReport() {
    Navigator.pop(context); // Close the sheet
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: const Text(
          'Report submitted successfully',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
        backgroundColor: _green,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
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
    return DraggableScrollableSheet(
      initialChildSize: 0.6,
      minChildSize: 0.4,
      maxChildSize: 0.95,
      expand: false,
      builder: (context, scrollController) {
        return Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: Column(
            children: [
              // Drag handle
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
                    // Title row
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
                      'Takes under 30 seconds',
                      style: TextStyle(color: _grey, fontSize: 13),
                    ),
                    const SizedBox(height: 24),

                    // Section 1 — INCIDENT TYPE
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
                        final isSelected = _selectedType == type['label'];
                        
                        return GestureDetector(
                          onTap: () {
                            setState(() {
                              _selectedType = type['label'];
                            });
                          },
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
                                  type['label'] as String,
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

                    // Section 2 — PHOTO
                    _buildSectionLabel('PHOTO (OPTIONAL)'),
                    GestureDetector(
                      onTap: _showPhotoOptions,
                      child: CustomPaint(
                        painter: _DashedBorderPainter(color: _grey),
                        child: Container(
                          height: 90,
                          alignment: Alignment.center,
                          child: const Column(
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
                    const SizedBox(height: 24),

                    // Section 3 — DESCRIPTION
                    _buildSectionLabel('ADDITIONAL DETAILS (OPTIONAL)'),
                    TextField(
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

                    // Section 4 — LOCATION
                    _buildSectionLabel('LOCATION'),
                    Container(
                      height: 50,
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF1F5F9),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Row(
                        children: [
                          Icon(Icons.location_on, color: _orange, size: 20),
                          SizedBox(width: 8),
                          Text(
                            'Andheri East, Mumbai',
                            style: TextStyle(color: _navy, fontWeight: FontWeight.w600),
                          ),
                          Spacer(),
                          Text(
                            'Auto-detected',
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
                      child: const Icon(Icons.location_pin, color: Colors.white, size: 32),
                    ),
                    
                    const SizedBox(height: 32),
                  ],
                ),
              ),
              
              // Submit Button
              Padding(
                padding: const EdgeInsets.all(16),
                child: SizedBox(
                  width: double.infinity,
                  height: 54,
                  child: ElevatedButton.icon(
                    onPressed: _submitReport,
                    icon: const Icon(Icons.send, size: 20),
                    label: const Text(
                      'Submit Report',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: _orange,
                      foregroundColor: Colors.white,
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        );
      },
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
    
    for (PathMetric pathMetric in path.computeMetrics()) {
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
