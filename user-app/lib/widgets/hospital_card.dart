import 'package:flutter/material.dart';
import '../models/hospital.dart';

class HospitalCard extends StatelessWidget {
  final Hospital hospital;
  final VoidCallback onTap;
  final bool isBest;

  const HospitalCard({Key? key, required this.hospital, required this.onTap, this.isBest = false}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final bool hasBeds = hospital.bedsAvailable > 0;

    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: const EdgeInsets.only(bottom: 16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: isBest ? const Color(0xFFF97316).withOpacity(0.5) : const Color(0xFFF1F5F9), width: isBest ? 2 : 1),
          boxShadow: [
            BoxShadow(
              color: isBest ? const Color(0xFFF97316).withOpacity(0.15) : Colors.black.withOpacity(0.04),
              blurRadius: isBest ? 24 : 12,
              offset: const Offset(0, 8),
            )
          ],
        ),
        child: Padding(
          padding: const EdgeInsets.all(20.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (isBest) ...[
                Row(
                  children: [
                    const Icon(Icons.star_rounded, color: Color(0xFFF97316), size: 18),
                    const SizedBox(width: 6),
                    const Text('OPTIMAL CHOICE', style: TextStyle(color: Color(0xFFF97316), fontSize: 10, fontWeight: FontWeight.w900, letterSpacing: 1.0)),
                  ],
                ),
                const SizedBox(height: 12),
              ],
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Text(
                      hospital.name,
                      style: const TextStyle(
                        color: Color(0xFF0F172A),
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        height: 1.2,
                        letterSpacing: -0.5,
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    decoration: BoxDecoration(
                      color: hasBeds ? const Color(0xFF10B981).withOpacity(0.1) : const Color(0xFFEF4444).withOpacity(0.1),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      hasBeds ? 'AVAILABLE' : 'FULL',
                      style: TextStyle(
                        color: hasBeds ? const Color(0xFF059669) : const Color(0xFFDC2626),
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 0.5,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  const Icon(Icons.location_on_rounded, color: Color(0xFF94A3B8), size: 16),
                  const SizedBox(width: 4),
                  Text(
                    '${hospital.distance} miles away',
                    style: const TextStyle(color: Color(0xFF64748B), fontSize: 13, fontWeight: FontWeight.w600),
                  ),
                ],
              ),
              const SizedBox(height: 20),
              Row(
                children: [
                  Expanded(
                    child: _buildStatItem('TRAUMA LEVEL', hospital.traumaLevel),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildStatItem(
                      'AVAILABLE BEDS',
                      hospital.bedsAvailable.toString(),
                      valueColor: hasBeds ? const Color(0xFF3B82F6) : const Color(0xFFEF4444),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStatItem(String label, String value, {Color valueColor = const Color(0xFF0F172A)}) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: const Color(0xFFF8FAFC),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFF1F5F9)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label, 
            style: const TextStyle(
              color: Color(0xFF94A3B8), 
              fontSize: 9, 
              fontWeight: FontWeight.bold,
              letterSpacing: 1.0,
            )
          ),
          const SizedBox(height: 4),
          Text(
            value, 
            style: TextStyle(
              color: valueColor, 
              fontSize: 18, 
              fontWeight: FontWeight.w900
            )
          ),
        ],
      ),
    );
  }
}
