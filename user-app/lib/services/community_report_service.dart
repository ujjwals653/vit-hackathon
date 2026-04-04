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
            ).timeout(const Duration(seconds: 45));
        return _client.storage.from(bucket).getPublicUrl(path);
      } catch (_) {
        continue;
      }
    }
    return null;
  }

  /// Inserts one row. No `.select().single()` — avoids failures when RLS allows
  /// insert but not returning rows to anon clients.
  static Future<void> insertReport({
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

    await _client.from('reports').insert(row).timeout(const Duration(seconds: 30));
  }

  /// Maps PostgREST / Postgres errors to short UI copy (e.g. missing `reports` table).
  static String friendlyReportsError(PostgrestException e) {
    final msg = e.message.toLowerCase();
    if (e.code == 'PGRST205' ||
        msg.contains('could not find the table') ||
        (msg.contains('relation') && msg.contains('does not exist'))) {
      return 'Reports table missing in Supabase. SQL Editor → run admin-dashboard/supabase/reports.sql, then retry.';
    }
    if (msg.contains('row-level security') || msg.contains('rls')) {
      return 'Permission denied — allow INSERT on public.reports for role anon (see reports.sql policies).';
    }
    return e.message;
  }
}
