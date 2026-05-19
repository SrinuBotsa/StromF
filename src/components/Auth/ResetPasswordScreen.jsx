import React, { useState, useRef } from "react";
import { TEXT2, BORDER, SURFACE2, TEXT, PRIMARY, DANGER } from "../../constants";
import { surveyorResetPassword } from "../../api/auth.js";

export default function ResetPasswordScreen({ email, onSubmit, onBack }) {
  const [password, setPassword]   = useState("");
  const [confirm, setConfirm]     = useState("");
  const [otp, setOtp]             = useState(["","","","","",""]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [confirmError, setConfirmError] = useState("");
  const inputs = useRef([]);

  // ── OTP box handlers ─────────────────────────────────────────────────────────
  const handleOtpChange = (value, index) => {
    // allow only single digit
    if (!/^\d?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    // auto-advance to next box on digit entry
    if (value && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const newOtp = ["","","","","",""];
    pasted.split("").forEach((ch, i) => { newOtp[i] = ch; });
    setOtp(newOtp);
    // focus the last filled box or the one after
    const focusIdx = Math.min(pasted.length, 5);
    inputs.current[focusIdx]?.focus();
  };

  // ── Confirm password inline validation ───────────────────────────────────────
  const handleConfirmChange = (e) => {
    const val = e.target.value;
    setConfirm(val);
    if (val && password && val !== password) {
      setConfirmError("Passwords do not match.");
    } else {
      setConfirmError("");
    }
  };

  // ── Submit ───────────────────────────────────────────────────────────────────
  const handleReset = async () => {
    setError("");

    if (!password) {
      setError("Please enter a new password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setConfirmError("Passwords do not match.");
      return;
    }

    const otpCode = otp.join("");
    if (otpCode.length < 6) {
      setError("Please enter the full 6-digit OTP.");
      return;
    }

    setLoading(true);
    try {
      await surveyorResetPassword(email, otpCode, password);
      onSubmit(); // navigate back to login on success
    } catch (e) {
      setError(e.message || "Reset failed. Please check your OTP and try again.");
      // clear OTP fields on failure so user can re-enter
      setOtp(["","","","","",""]);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen" style={{
      display:"flex",
      flexDirection:"column",
      justifyContent:"center",
      minHeight:"100vh",
      paddingTop:40
    }}>
      <button className="back-btn" onClick={onBack}>←</button>

      <div style={{textAlign:"center",marginBottom:24}}>
        <div style={{fontSize:20,fontWeight:700}}>Reset password</div>
        <div style={{fontSize:13,color:TEXT2,marginTop:4}}>{email}</div>
      </div>

      {/* Global error */}
      {error && (
        <div style={{
          background:"rgba(224,85,85,.12)",
          border:"1px solid " + DANGER,
          borderRadius:8,
          padding:"10px 14px",
          marginBottom:14,
          fontSize:12,
          color:DANGER
        }}>
          {error}
        </div>
      )}

      <div className="field">
        <div className="label">New Password</div>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter new password"
          disabled={loading}
        />
      </div>

      <div className="field">
        <div className="label">Confirm Password</div>
        <input
          type="password"
          value={confirm}
          onChange={handleConfirmChange}
          placeholder="Confirm password"
          disabled={loading}
        />
        {/* Inline password-mismatch error — no native alert() */}
        {confirmError && (
          <div style={{
            marginTop:6,
            fontSize:12,
            color:DANGER
          }}>
            {confirmError}
          </div>
        )}
      </div>

      {/* OTP boxes */}
      <div style={{marginTop:12, marginBottom:8, fontSize:12, color:TEXT2}}>
        Enter OTP
      </div>
      <div style={{display:"flex", gap:8, justifyContent:"space-between", marginBottom:20}}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={el => inputs.current[i] = el}
            value={digit}
            onChange={e => handleOtpChange(e.target.value, i)}
            onKeyDown={e => handleOtpKeyDown(e, i)}
            onPaste={i === 0 ? handleOtpPaste : undefined}
            maxLength={1}
            inputMode="numeric"
            disabled={loading}
            style={{
              width:40,
              height:48,
              textAlign:"center",
              fontSize:18,
              fontWeight:700,
              borderRadius:8,
              border:"1.5px solid " + (digit ? PRIMARY : BORDER),
              background:SURFACE2,
              color:TEXT,
              outline:"none"
            }}
          />
        ))}
      </div>

      <button className="btn-primary" onClick={handleReset} disabled={loading}>
        {loading ? "Resetting…" : "Reset Password →"}
      </button>
    </div>
  );
}
