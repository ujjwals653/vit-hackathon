import 'package:image_picker/image_picker.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Submits community incident rows to Supabase `reports` (matches admin-dashboard schema).
class CommunityReportService {
  CommunityReportService._();

  /// Try buckets in order — create at least one as public in Supabase Storage.
  static const List<String> photoBuckets = ['report-photos', 'incident-photos'];

  static SupabaseClient get _client => Supabase.instance.client;

  /// Stable id when not signed in (per app session).
  static String reporterUserId() {
    final u = _client.auth.currentUser;
    if (u != null) return u.id;
    _sessionAnonId ??= 'anon_${DateTime.now().millisecondsSinceEpoch}';
    return _sessionAnonId!;
  }

  static String? _sessionAnonId;

  /// Upload image; returns public URL or null if all buckets fail.
  static Future<String?> uploadPhoto(XFile file, {String? userKey}) async {
    final key = userKey ?? reporterUserId();
    // Use file.name (not file.path) — on web, path is a blob URL not a real path
    final rawName = file.name.isNotEmpty ? file.name : file.path.split('/').last;
    final ext = rawName.contains('.') ? rawName.split('.').last.toLowerCase() : 'jpg';
    final safeExt = ['jpg', 'jpeg', 'png', 'gif', 'webp'].contains(ext) ? ext : 'jpg';
    final contentType = safeExt == 'png' ? 'image/png' : 'image/jpeg';
    // XFile.readAsBytes() works on web AND mobile (unlike dart:io File)
    final bytes = await file.readAsBytes();

    for (final bucket in photoBuckets) {
      try {
        final path = '$key/${DateTime.now().millisecondsSinceEpoch}.$safeExt';
        await _client.storage.from(bucket).uploadBinary(
              path,
              bytes,
              fileOptions: FileOptions(contentType: contentType, upsert: true),
            );
        return _client.storage.from(bucket).getPublicUrl(path);
      } catch (_) {
        continue;
      }
    }
    return null;
  }

  static Future<Map<String, dynamic>> insertReport({
    required String incidentType,
    required String description,
    required String severity,
    required double lat,
    required double lng,
    required String address,
    String? photoUrl,
  }) async {
    final row = <String, dynamic>{
      'user_id': reporterUserId(),
      'incident_type': incidentType,
      'description': description,
      'severity': severity,
      'lat': lat,
      'lng': lng,
      'address': address,
      'status': 'pending',
      'verified': false,
    };
    if (photoUrl != null && photoUrl.isNotEmpty) {
      row['photo_url'] = photoUrl;
    }

    final res = await _client.from('reports').insert(row).select('id').single();
    return Map<String, dynamic>.from(res);
  }
}
