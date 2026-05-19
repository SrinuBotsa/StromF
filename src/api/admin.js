import { api } from './client.js';

// ── Stats ─────────────────────────────────────────────────────────────────────
export const getStats        = ()  => api.get('/api/admin/stats');
export const getWeeklyStats  = ()  => api.get('/api/admin/stats/weekly');

// ── Submissions ───────────────────────────────────────────────────────────────
export const getSubmissions  = (params = {}) => {
  const q = new URLSearchParams();
  if (params.status)        q.set('status',        params.status);
  if (params.division)      q.set('division',      params.division);
  if (params.serviceNumber) q.set('serviceNumber', params.serviceNumber);
  if (params.surveyorId)    q.set('surveyorId',    params.surveyorId);
  if (params.from)          q.set('from',          params.from);
  if (params.to)            q.set('to',            params.to);
  q.set('page', params.page || 0);
  q.set('size', params.size || 50);
  return api.get(`/api/admin/submissions?${q.toString()}`);
};

export const getSubmissionById = (id) =>
  api.get(`/api/admin/submissions/${id}`);

export const deleteSubmission = (id) =>
  api.delete(`/api/admin/submissions/${id}`);

export const getAuditLog = (id) =>
  api.get(`/api/admin/submissions/${id}/audit`);

export const createSubmission = (data, imageFiles = {}) => {
  const form = new FormData();
  form.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
  if (imageFiles.panels)   form.append('panels_image',     imageFiles.panels);
  if (imageFiles.inverter) form.append('inverter_image',   imageFiles.inverter);
  if (imageFiles.earth)    form.append('earth_image',      imageFiles.earth);
  if (imageFiles.bill)     form.append('bill_image',       imageFiles.bill);
  if (imageFiles.aadhar)   form.append('aadhar_image',     imageFiles.aadhar);
  if (imageFiles.doc1)     form.append('document_image_1', imageFiles.doc1);
  if (imageFiles.doc2)     form.append('document_image_2', imageFiles.doc2);
  return api.postForm('/api/admin/submissions', form);
};

export const updateSubmission = (id, data, imageFiles = {}) => {
  const form = new FormData();
  form.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
  if (imageFiles.panels)   form.append('panels_image',     imageFiles.panels);
  if (imageFiles.inverter) form.append('inverter_image',   imageFiles.inverter);
  if (imageFiles.earth)    form.append('earth_image',      imageFiles.earth);
  if (imageFiles.bill)     form.append('bill_image',       imageFiles.bill);
  if (imageFiles.aadhar)   form.append('aadhar_image',     imageFiles.aadhar);
  if (imageFiles.doc1)     form.append('document_image_1', imageFiles.doc1);
  if (imageFiles.doc2)     form.append('document_image_2', imageFiles.doc2);
  return api.putForm(`/api/admin/submissions/${id}`, form);
};

export const importExcel = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.postForm('/api/admin/submissions/import', form);
};

export const exportExcel = (params = {}) => {
  const q = new URLSearchParams();
  if (params.status)        q.set('status',        params.status);
  if (params.division)      q.set('division',      params.division);
  if (params.serviceNumber) q.set('serviceNumber', params.serviceNumber);
  if (params.surveyorId)    q.set('surveyorId',    params.surveyorId);
  if (params.from)          q.set('from',          params.from);
  if (params.to)            q.set('to',            params.to);
  return `${import.meta.env.VITE_API_URL || 'https://helios-greenlight-solar.onrender.com'}/api/admin/submissions/export/excel?${q.toString()}`;
};

export const exportPdf = (params = {}) => {
  const q = new URLSearchParams();
  if (params.status)        q.set('status',        params.status);
  if (params.division)      q.set('division',      params.division);
  if (params.serviceNumber) q.set('serviceNumber', params.serviceNumber);
  if (params.surveyorId)    q.set('surveyorId',    params.surveyorId);
  if (params.from)          q.set('from',          params.from);
  if (params.to)            q.set('to',            params.to);
  return `${import.meta.env.VITE_API_URL || 'https://helios-greenlight-solar.onrender.com'}/api/admin/submissions/export/pdf?${q.toString()}`;
};

// ── Surveyors + access ────────────────────────────────────────────────────────
export const getSurveyors     = ()         => api.get('/api/admin/surveyors');
export const getAllowedEmails = ()         => api.get('/api/admin/allowed-emails');
export const addAllowedEmail  = (email)    => api.post('/api/admin/allowed-emails', { email });
export const removeAllowedEmail = (id)    => api.delete(`/api/admin/allowed-emails/${id}`);