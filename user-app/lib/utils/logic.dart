import '../models/hospital.dart';

List<Hospital> filterHospitals(List<Hospital> hospitals, String query) {
  if (query.isEmpty) return hospitals;
  
  final lowerQuery = query.toLowerCase();
  return hospitals.where((h) {
    return h.name.toLowerCase().contains(lowerQuery) ||
           h.traumaLevel.toLowerCase().contains(lowerQuery) ||
           h.status.toLowerCase().contains(lowerQuery);
  }).toList();
}

List<Hospital> sortHospitalsByDistance(List<Hospital> hospitals, {bool ascending = true}) {
  final sorted = List<Hospital>.from(hospitals);
  sorted.sort((a, b) {
    if (a.distance < b.distance) return ascending ? -1 : 1;
    if (a.distance > b.distance) return ascending ? 1 : -1;
    return 0;
  });
  return sorted;
}

List<Hospital> sortHospitalsByBeds(List<Hospital> hospitals, {bool ascending = false}) {
  final sorted = List<Hospital>.from(hospitals);
  sorted.sort((a, b) {
    if (a.bedsAvailable < b.bedsAvailable) return ascending ? -1 : 1;
    if (a.bedsAvailable > b.bedsAvailable) return ascending ? 1 : -1;
    return 0;
  });
  return sorted;
}

List<Hospital> getAvailableEmergencyHospitals(List<Hospital> hospitals) {
  return hospitals.where((h) => h.isEmergencyReady && h.bedsAvailable > 0).toList();
}
