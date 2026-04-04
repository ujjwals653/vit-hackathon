import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'discover_screen.dart';

// ─── Login Screen ─────────────────────────────────────────────────────────────
/// Bridges phone-number inputs to Supabase Email/Password auth by converting
/// the phone to `<phone>@mobile.resqnet.local`. The user never sees the email.
class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen>
    with SingleTickerProviderStateMixin {
  // ── Constants ────────────────────────────────────────────────────────────
  static const Color _navy   = Color(0xFF1E293B);
  static const Color _orange = Color(0xFFF97316);
  static const Color _grey   = Color(0xFF64748B);
  static const Color _light  = Color(0xFFF8FAFC);
  static const Color _border = Color(0xFFE2E8F0);
  static const String _emailSuffix = '@mobile.resqnet.local';

  // ── State ────────────────────────────────────────────────────────────────
  bool _isSignUp = false;
  bool _isLoading = false;
  bool _obscurePassword = true;
  String? _errorMsg;
  String? _successMsg;

  final _formKey = GlobalKey<FormState>();
  final _nameController     = TextEditingController();
  final _phoneController    = TextEditingController();
  final _passwordController = TextEditingController();
  final _emailController    = TextEditingController();

  late AnimationController _animController;
  late Animation<double>   _fadeAnim;
  late Animation<Offset>   _slideAnim;

  @override
  void initState() {
    super.initState();
    _animController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 600),
    );
    _fadeAnim  = CurvedAnimation(parent: _animController, curve: Curves.easeOut);
    _slideAnim = Tween<Offset>(begin: const Offset(0, 0.07), end: Offset.zero)
        .animate(CurvedAnimation(parent: _animController, curve: Curves.easeOut));
    _animController.forward();
  }

  @override
  void dispose() {
    _animController.dispose();
    _nameController.dispose();
    _phoneController.dispose();
    _passwordController.dispose();
    _emailController.dispose();
    super.dispose();
  }

  // ── Helpers ──────────────────────────────────────────────────────────────

  /// Converts a raw 10-digit phone into the synthetic email used in Supabase.
  String _phoneToEmail(String phone) => '$phone$_emailSuffix';

  void _setError(String? msg)   => setState(() { _errorMsg = msg; _successMsg = null; });
  void _setSuccess(String? msg) => setState(() { _successMsg = msg; _errorMsg = null; });

  // ── Auth Actions ─────────────────────────────────────────────────────────

  Future<void> _handleSubmit() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    setState(() { _isLoading = true; _errorMsg = null; _successMsg = null; });

    final phone    = _phoneController.text.trim();
    final password = _passwordController.text.trim();
    final email    = _phoneToEmail(phone);

    try {
      if (_isSignUp) {
        final name        = _nameController.text.trim();
        final backupEmail = _emailController.text.trim();

        final res = await Supabase.instance.client.auth.signUp(
          email: email,
          password: password,
          data: {
            'full_name':    name,
            'phone':        phone,
            if (backupEmail.isNotEmpty) 'backup_email': backupEmail,
          },
        );

        if (res.user == null) {
          _setError('Sign up failed. Please try again.');
          return;
        }

        // If session is null, email confirmation is ON — attempt immediate sign in
        // (works only if admin turned OFF "Confirm email" in Supabase Dashboard)
        if (res.session == null) {
          try {
            final signInRes = await Supabase.instance.client.auth.signInWithPassword(
              email: email,
              password: password,
            );
            if (signInRes.session != null) {
              _goHome();
              return;
            }
          } catch (_) {}
          _setSuccess(
            'Account created! Please disable "Confirm email" in Supabase Dashboard '
            '(Auth → Providers → Email → Confirm email: OFF), then sign in.',
          );
          return;
        }
        _goHome();
      } else {
        final res = await Supabase.instance.client.auth.signInWithPassword(
          email: email,
          password: password,
        );

        if (res.session == null) {
          _setError('Sign in failed. Check your phone number and password.');
          return;
        }
        _goHome();
      }
    } on AuthException catch (e) {
      _setError(e.message);
    } catch (e) {
      _setError('Something went wrong. Please try again.');
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _goHome() {
    Navigator.pushReplacement(
      context,
      PageRouteBuilder(
        pageBuilder: (_, __, ___) => const DiscoverScreen(),
        transitionsBuilder: (_, animation, __, child) =>
            FadeTransition(opacity: animation, child: child),
        transitionDuration: const Duration(milliseconds: 400),
      ),
    );
  }

  void _toggleMode() {
    setState(() {
      _isSignUp = !_isSignUp;
      _errorMsg = null;
      _successMsg = null;
      _nameController.clear();
      _emailController.clear();
    });
    // Re-run entrance animation
    _animController.reset();
    _animController.forward();
  }

  // ── Build ─────────────────────────────────────────────────────────────────

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: _light,
      body: SafeArea(
        child: FadeTransition(
          opacity: _fadeAnim,
          child: SlideTransition(
            position: _slideAnim,
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 24),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const SizedBox(height: 52),

                    // ── Hero ──────────────────────────────────────────────
                    Center(child: _buildHero()),
                    const SizedBox(height: 40),

                    // ── Card ──────────────────────────────────────────────
                    _buildCard(),
                    const SizedBox(height: 24),

                    // ── Toggle Sign In / Sign Up ──────────────────────────
                    _buildToggle(),
                    const SizedBox(height: 32),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  // ── Hero Section ──────────────────────────────────────────────────────────

  Widget _buildHero() {
    return Column(
      children: [
        Container(
          width: 88,
          height: 88,
          decoration: BoxDecoration(
            color: const Color(0xFFFFF7ED),
            borderRadius: BorderRadius.circular(24),
            boxShadow: [
              BoxShadow(
                color: _orange.withOpacity(0.25),
                blurRadius: 24,
                spreadRadius: 4,
              ),
            ],
          ),
          child: const Icon(Icons.shield_rounded, size: 48, color: _orange),
        ),
        const SizedBox(height: 14),
        const Text(
          'ResQNet',
          style: TextStyle(
            color: _navy,
            fontSize: 26,
            fontWeight: FontWeight.w800,
            letterSpacing: -0.5,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          _isSignUp ? 'Create your account' : 'Welcome back',
          style: const TextStyle(color: _grey, fontSize: 14, fontWeight: FontWeight.w500),
        ),
      ],
    );
  }

  // ── Card containing all fields ────────────────────────────────────────────

  Widget _buildCard() {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: _border, width: 1.5),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 16,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // ── Messages ──
          if (_errorMsg != null)
            _buildBanner(
              msg: _errorMsg!,
              bgColor: const Color(0xFFFFF1F2),
              textColor: const Color(0xFFBE123C),
              icon: Icons.error_outline_rounded,
            ),
          if (_successMsg != null)
            _buildBanner(
              msg: _successMsg!,
              bgColor: const Color(0xFFF0FDF4),
              textColor: const Color(0xFF15803D),
              icon: Icons.check_circle_outline_rounded,
            ),

          // ── Display Name (Sign Up only) ──
          if (_isSignUp) ...[
            _buildLabel('Display Name'),
            _buildTextField(
              controller: _nameController,
              hint: 'e.g. Jane Doe',
              icon: Icons.person_outline_rounded,
              validator: (v) => (v == null || v.trim().isEmpty)
                  ? 'Display name is required'
                  : null,
            ),
            const SizedBox(height: 16),
          ],

          // ── Phone Number ──
          _buildLabel('Phone Number'),
          _buildPhoneField(),
          const SizedBox(height: 16),

          // ── Password ──
          _buildLabel('Password'),
          _buildPasswordField(),

          // ── Email (Sign Up, optional) ──
          if (_isSignUp) ...[
            const SizedBox(height: 16),
            _buildLabel('Email', optional: true),
            _buildTextField(
              controller: _emailController,
              hint: 'jane@example.com',
              icon: Icons.mail_outline_rounded,
              keyboardType: TextInputType.emailAddress,
            ),
          ],

          const SizedBox(height: 24),

          // ── Submit ──
          _buildSubmitButton(),
        ],
      ),
    );
  }

  // ── Form helpers ──────────────────────────────────────────────────────────

  Widget _buildLabel(String label, {bool optional = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        children: [
          Text(
            label,
            style: const TextStyle(
              color: _navy,
              fontSize: 13,
              fontWeight: FontWeight.w700,
            ),
          ),
          if (optional)
            const Text(
              '  (Optional)',
              style: TextStyle(color: _grey, fontSize: 12, fontWeight: FontWeight.w400),
            ),
        ],
      ),
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String hint,
    required IconData icon,
    TextInputType keyboardType = TextInputType.text,
    String? Function(String?)? validator,
  }) {
    return TextFormField(
      controller: controller,
      keyboardType: keyboardType,
      validator: validator,
      style: const TextStyle(color: _navy, fontSize: 15, fontWeight: FontWeight.w500),
      decoration: InputDecoration(
        hintText: hint,
        hintStyle: const TextStyle(color: Color(0xFFCBD5E1), fontSize: 15),
        prefixIcon: Icon(icon, color: _grey, size: 20),
        filled: true,
        fillColor: const Color(0xFFF8FAFC),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: _border, width: 1.5),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: _border, width: 1.5),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: _orange, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFFBE123C), width: 1.5),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFFBE123C), width: 2),
        ),
      ),
    );
  }

  Widget _buildPhoneField() {
    return TextFormField(
      controller: _phoneController,
      keyboardType: TextInputType.phone,
      inputFormatters: [
        FilteringTextInputFormatter.digitsOnly,
        LengthLimitingTextInputFormatter(10),
      ],
      validator: (v) {
        if (v == null || v.trim().isEmpty) return 'Phone number is required';
        if (v.trim().length != 10) return 'Enter a valid 10-digit number';
        return null;
      },
      style: const TextStyle(
        color: _navy,
        fontSize: 16,
        fontWeight: FontWeight.w600,
        letterSpacing: 1.5,
      ),
      decoration: InputDecoration(
        hintText: '98765 43210',
        hintStyle: const TextStyle(
          color: Color(0xFFCBD5E1),
          fontSize: 16,
          letterSpacing: 1.5,
          fontWeight: FontWeight.w400,
        ),
        prefixIcon: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
          child: const Text(
            '+91',
            style: TextStyle(
              color: _navy,
              fontSize: 15,
              fontWeight: FontWeight.w700,
            ),
          ),
        ),
        prefixIconConstraints: const BoxConstraints(minWidth: 0, minHeight: 0),
        suffixIcon: const Icon(Icons.phone_android_rounded, color: _orange, size: 20),
        filled: true,
        fillColor: const Color(0xFFF8FAFC),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: _border, width: 1.5),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: _border, width: 1.5),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: _orange, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFFBE123C), width: 1.5),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFFBE123C), width: 2),
        ),
      ),
    );
  }

  Widget _buildPasswordField() {
    return TextFormField(
      controller: _passwordController,
      obscureText: _obscurePassword,
      validator: (v) {
        if (v == null || v.isEmpty) return 'Password is required';
        if (v.length < 6) return 'Password must be at least 6 characters';
        return null;
      },
      style: const TextStyle(color: _navy, fontSize: 15),
      decoration: InputDecoration(
        hintText: '••••••••',
        hintStyle: const TextStyle(color: Color(0xFFCBD5E1), fontSize: 20, letterSpacing: 3),
        prefixIcon: const Icon(Icons.lock_outline_rounded, color: _grey, size: 20),
        suffixIcon: GestureDetector(
          onTap: () => setState(() => _obscurePassword = !_obscurePassword),
          child: Icon(
            _obscurePassword ? Icons.visibility_outlined : Icons.visibility_off_outlined,
            color: _grey,
            size: 20,
          ),
        ),
        filled: true,
        fillColor: const Color(0xFFF8FAFC),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: _border, width: 1.5),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: _border, width: 1.5),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: _orange, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFFBE123C), width: 1.5),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFFBE123C), width: 2),
        ),
      ),
    );
  }

  Widget _buildSubmitButton() {
    return SizedBox(
      width: double.infinity,
      height: 54,
      child: ElevatedButton(
        onPressed: _isLoading ? null : _handleSubmit,
        style: ElevatedButton.styleFrom(
          backgroundColor: _orange,
          foregroundColor: Colors.white,
          elevation: 0,
          disabledBackgroundColor: const Color(0xFFCBD5E1),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        ),
        child: _isLoading
            ? const SizedBox(
                width: 22,
                height: 22,
                child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white),
              )
            : Text(
                _isSignUp ? 'Create Account' : 'Sign In',
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
      ),
    );
  }

  Widget _buildBanner({
    required String msg,
    required Color bgColor,
    required Color textColor,
    required IconData icon,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: bgColor,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: textColor, size: 18),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              msg,
              style: TextStyle(color: textColor, fontSize: 13, fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }

  // ── Mode Toggle ───────────────────────────────────────────────────────────

  Widget _buildToggle() {
    return Center(
      child: GestureDetector(
        onTap: _toggleMode,
        child: RichText(
          text: TextSpan(
            style: const TextStyle(fontSize: 14, color: _grey),
            children: [
              TextSpan(
                text: _isSignUp ? 'Already have an account?  ' : "Don't have an account?  ",
              ),
              TextSpan(
                text: _isSignUp ? 'Sign In' : 'Sign Up',
                style: const TextStyle(
                  color: _orange,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
