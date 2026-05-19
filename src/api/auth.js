import { api, saveToken, saveRole } from './client.js';

export async function adminLogin(email, password) {
  return api.post('/api/auth/admin/login', { email, password });
}

export async function adminVerify2fa(email, otp) {
  const res = await api.post('/api/auth/admin/verify-2fa', { email, otp });
  saveToken(res.token, res.role);   // role-scoped key
  saveRole(res.role);
  return res;
}

export async function surveyorLogin(email, password) {
  return api.post('/api/auth/surveyor/login', { email, password });
}

export async function surveyorVerifyOtp(email, otp) {
  const res = await api.post('/api/auth/surveyor/verify-otp', { email, otp });
  saveToken(res.token, res.role);   // role-scoped key
  saveRole(res.role);
  return res;
}

export async function surveyorSignup(name, email, phone, password) {
  return api.post('/api/auth/surveyor/signup', { name, email, phone, password });
}

export async function surveyorForgotPassword(email) {
  return api.post('/api/auth/surveyor/forgot-password', { email });
}

export async function surveyorResetPassword(email, otp, newPassword) {
  return api.post('/api/auth/surveyor/reset-password', { email, otp, newPassword });
}