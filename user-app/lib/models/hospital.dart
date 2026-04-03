class Location {
  final double lat;
  final double lng;

  const Location({required this.lat, required this.lng});
}

class Hospital {
  final int id;
  final String name;
  final Location location;
  final String status;
  final String type;
  final int bedsAvailable;
  final int ambulances;
  final String traumaLevel;
  final double distance;
  final String contact;
  final bool isEmergencyReady;

  const Hospital({
    required this.id,
    required this.name,
    required this.location,
    required this.status,
    required this.type,
    required this.bedsAvailable,
    required this.ambulances,
    required this.traumaLevel,
    required this.distance,
    required this.contact,
    required this.isEmergencyReady,
  });
}
