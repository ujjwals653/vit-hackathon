import 'dart:async';
import 'package:flutter/material.dart';
import 'discover_screen.dart';


// ─── OTP Verification Screen ──────────────────────────────────────────────────
class OtpVerificationScreen extends StatefulWidget {
  final String phoneNumber;

  const OtpVerificationScreen({super.key, required this.phoneNumber});

  @override
  State<OtpVerificationScreen> createState() => _OtpVerificationScreenState();
}

class _OtpVerificationScreenState extends State<OtpVerificationScreen>
    with SingleTickerProviderStateMixin {
  // Constants
  static const Color _navy = Color(0xFF1E293B);
  static const Color _orange = Color(0xFFF97316);
  static const Color _grey = Color(0xFF64748B);
  static const Color _disabledGrey = Color(0xFF94A3B8);

  // OTP state
  final List<String> _digits = [];
  bool _isVerifying = false;

  // Resend timer
  Timer? _resendTimer;
  int _resendSeconds = 0;
  bool _resendEnabled = true;

  // Entrance animation
  late AnimationController _animController;
  late Animation<double> _fadeAnim;
  late Animation<Offset> _slideAnim;

  @override
  void initState() {
    super.initState();
    _animController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 600),
    );
    _fadeAnim = CurvedAnimation(parent: _animController, curve: Curves.easeOut);
    _slideAnim = Tween<Offset>(begin: const Offset(0, 0.08), end: Offset.zero)
        .animate(
            CurvedAnimation(parent: _animController, curve: Curves.easeOut));
    _animController.forward();
  }

  @override
  void dispose() {
    _resendTimer?.cancel();
    _animController.dispose();
    super.dispose();
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  String get _maskedPhone {
    // Show last 4 digits, mask rest
    final digits = widget.phoneNumber;
    if (digits.length < 4) return digits;
    final last4 = digits.substring(digits.length - 4);
    final masked = '●●●●●● $last4';
    return '+91 $masked';
  }

  void _addDigit(String d) {
    if (_digits.length >= 4 || _isVerifying) return;
    setState(() => _digits.add(d));
    if (_digits.length == 4) {
      _triggerAutoVerify();
    }
  }

  void _removeDigit() {
    if (_digits.isEmpty || _isVerifying) return;
    setState(() => _digits.removeLast());
  }

  Future<void> _triggerAutoVerify() async {
    await Future.delayed(const Duration(milliseconds: 300));
    if (!mounted) return;
    _verify();
  }

  Future<void> _verify() async {
    if (_digits.length < 4 || _isVerifying) return;
    setState(() => _isVerifying = true);
    // Simulate brief network call
    await Future.delayed(const Duration(milliseconds: 700));
    if (!mounted) return;
    // Accept any 4-digit combo
    Navigator.pushReplacement(
      context,
      PageRouteBuilder(
        pageBuilder: (_, __, ___) => const DiscoverScreen(),
        transitionsBuilder: (_, animation, __, child) => FadeTransition(
          opacity: animation,
          child: child,
        ),
        transitionDuration: const Duration(milliseconds: 400),
      ),
    );
  }

  void _startResendTimer() {
    setState(() {
      _resendEnabled = false;
      _resendSeconds = 30;
    });
    _resendTimer?.cancel();
    _resendTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      setState(() => _resendSeconds--);
      if (_resendSeconds <= 0) {
        timer.cancel();
        setState(() => _resendEnabled = true);
      }
    });
  }

  // ── Build ──────────────────────────────────────────────────────────────────

  @override
  Widget build(BuildContext context) {
    final bottomInset = MediaQuery.of(context).viewPadding.bottom;

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      body: FadeTransition(
        opacity: _fadeAnim,
        child: SlideTransition(
          position: _slideAnim,
          child: SafeArea(
            bottom: false,
            child: Column(
              children: [
                // Scrollable top content
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.symmetric(horizontal: 24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const SizedBox(height: 48),
                        // Back button
                        InkWell(
                          onTap: () => Navigator.pop(context),
                          borderRadius: BorderRadius.circular(50),
                          child: Container(
                            width: 40,
                            height: 40,
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(50),
                              border: Border.all(
                                  color: const Color(0xFFE2E8F0), width: 1.5),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black.withOpacity(0.05),
                                  blurRadius: 8,
                                  offset: const Offset(0, 2),
                                ),
                              ],
                            ),
                            child: const Icon(Icons.arrow_back,
                                color: _navy, size: 20),
                          ),
                        ),
                        const SizedBox(height: 24),
                        const Text(
                          'Verify your number',
                          style: TextStyle(
                            color: _navy,
                            fontSize: 24,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        const SizedBox(height: 8),
                        RichText(
                          text: TextSpan(
                            style:
                                const TextStyle(fontSize: 15, color: _grey),
                            children: [
                              const TextSpan(text: 'OTP sent to '),
                              TextSpan(
                                text: _maskedPhone,
                                style: const TextStyle(
                                  color: _navy,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 4),
                        GestureDetector(
                          onTap: () => Navigator.pop(context),
                          child: const Text(
                            'Change number',
                            style: TextStyle(
                              color: _orange,
                              fontSize: 13,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),

                        // OTP boxes
                        const SizedBox(height: 32),
                        _buildOtpBoxes(),

                        const SizedBox(height: 28),

                        // Verify button
                        _buildVerifyButton(),

                        const SizedBox(height: 12),

                        // Resend row
                        _buildResendRow(),

                        const SizedBox(height: 24),
                      ],
                    ),
                  ),
                ),

                // Custom numpad pinned to bottom
                _buildNumpad(bottomInset),
              ],
            ),
          ),
        ),
      ),
    );
  }

  // ── OTP display boxes ──────────────────────────────────────────────────────

  Widget _buildOtpBoxes() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: List.generate(4, (i) {
        final isFilled = i < _digits.length;
        final isActive = i == _digits.length && !_isVerifying;

        Color borderColor;
        Color bgColor;
        List<BoxShadow> shadows = [];

        if (isFilled) {
          borderColor = _orange;
          bgColor = const Color(0xFFFFF7ED);
        } else if (isActive) {
          borderColor = _orange;
          bgColor = Colors.white;
          shadows = [
            BoxShadow(
              color: _orange.withValues(alpha: 0.30),
              blurRadius: 8,
              spreadRadius: 1,
            ),
          ];
        } else {
          borderColor = const Color(0xFFE2E8F0);
          bgColor = Colors.white;
        }

        return Row(
          children: [
            AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              width: 60,
              height: 70,
              decoration: BoxDecoration(
                color: bgColor,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: borderColor, width: 2),
                boxShadow: shadows,
              ),
              child: Center(
                child: Text(
                  isFilled ? _digits[i] : '',
                  style: const TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.w800,
                    color: _navy,
                  ),
                ),
              ),
            ),
            if (i < 3) const SizedBox(width: 16),
          ],
        );
      }),
    );
  }

  // ── Verify button ──────────────────────────────────────────────────────────

  Widget _buildVerifyButton() {
    final bool canVerify = _digits.length == 4 && !_isVerifying;

    return SizedBox(
      width: double.infinity,
      height: 54,
      child: ElevatedButton(
        onPressed: canVerify ? _verify : null,
        style: ElevatedButton.styleFrom(
          backgroundColor: canVerify ? _orange : _disabledGrey,
          foregroundColor: Colors.white,
          elevation: 0,
          shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16)),
          disabledBackgroundColor: _disabledGrey,
        ),
        child: _isVerifying
            ? const SizedBox(
                width: 22,
                height: 22,
                child: CircularProgressIndicator(
                  strokeWidth: 2.5,
                  color: Colors.white,
                ),
              )
            : const Text(
                'Verify OTP',
                style: TextStyle(
                    fontSize: 16, fontWeight: FontWeight.w700),
              ),
      ),
    );
  }

  // ── Resend row ─────────────────────────────────────────────────────────────

  Widget _buildResendRow() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        const Text(
          "Didn't receive OTP? ",
          style: TextStyle(color: _grey, fontSize: 14),
        ),
        _resendEnabled
            ? GestureDetector(
                onTap: _startResendTimer,
                child: const Text(
                  'Resend',
                  style: TextStyle(
                    color: _orange,
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              )
            : Text(
                'Resend in ${_resendSeconds}s',
                style: const TextStyle(
                  color: _disabledGrey,
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                ),
              ),
      ],
    );
  }

  // ── Custom numpad ──────────────────────────────────────────────────────────

  Widget _buildNumpad(double bottomInset) {
    final keys = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['', '0', 'back'],
    ];

    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.10),
            blurRadius: 20,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      padding: EdgeInsets.fromLTRB(20, 16, 20, 16 + bottomInset),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: keys.map((row) {
          return Padding(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Row(
              children: row.map((key) {
                if (key.isEmpty) return const Expanded(child: SizedBox());
                return Expanded(
                  child: _NumpadKey(
                    label: key,
                    onTap: key == 'back'
                        ? _removeDigit
                        : () => _addDigit(key),
                  ),
                );
              }).toList(),
            ),
          );
        }).toList(),
      ),
    );
  }
}

// ─── Numpad key widget ────────────────────────────────────────────────────────

class _NumpadKey extends StatelessWidget {
  final String label;
  final VoidCallback onTap;

  static const Color _navy = Color(0xFF1E293B);

  const _NumpadKey({required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final isBack = label == 'back';

    return SizedBox(
      height: 68,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(50),
          child: Center(
            child: isBack
                ? const Icon(Icons.backspace_outlined,
                    size: 24, color: _navy)
                : Text(
                    label,
                    style: const TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.w700,
                      color: _navy,
                    ),
                  ),
          ),
        ),
      ),
    );
  }
}
