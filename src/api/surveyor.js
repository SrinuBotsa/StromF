import { api } from './client.js';

// ── Lookup ────────────────────────────────────────────────────────────────────
export const lookupByServiceNumber = (serviceNumber) =>
  api.get(`/api/surveyor/submissions/lookup?serviceNumber=${encodeURIComponent(serviceNumber)}`);

// ── Submit (create) ───────────────────────────────────────────────────────────
export const submitForm = (data, imageFiles = {}) => {
  const form = new FormData();
  form.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
  if (imageFiles.panels)   form.append('panels_image',     imageFiles.panels);
  if (imageFiles.inverter) form.append('inverter_image',   imageFiles.inverter);
  if (imageFiles.earth)    form.append('earth_image',      imageFiles.earth);
  if (imageFiles.bill)     form.append('bill_image',       imageFiles.bill);
  if (imageFiles.aadhar)   form.append('aadhar_image',     imageFiles.aadhar);
  if (imageFiles.doc1)     form.append('document_image_1', imageFiles.doc1);
  if (imageFiles.doc2)     form.append('document_image_2', imageFiles.doc2);
  return api.postForm('/api/surveyor/submissions', form);
};

// ── Edit ──────────────────────────────────────────────────────────────────────
export const updateForm = (id, data, imageFiles = {}) => {
  const form = new FormData();
  form.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
  if (imageFiles.panels)   form.append('panels_image',     imageFiles.panels);
  if (imageFiles.inverter) form.append('inverter_image',   imageFiles.inverter);
  if (imageFiles.earth)    form.append('earth_image',      imageFiles.earth);
  if (imageFiles.bill)     form.append('bill_image',       imageFiles.bill);
  if (imageFiles.aadhar)   form.append('aadhar_image',     imageFiles.aadhar);
  if (imageFiles.doc1)     form.append('document_image_1', imageFiles.doc1);
  if (imageFiles.doc2)     form.append('document_image_2', imageFiles.doc2);
  return api.putForm(`/api/surveyor/submissions/${id}`, form);
};

// ── Delete ────────────────────────────────────────────────────────────────────
export const deleteSubmission = (id) =>
  api.delete(`/api/surveyor/submissions/${id}`);

// ── My submissions ────────────────────────────────────────────────────────────
export const getMySubmissions = (params = {}) => {
  const q = new URLSearchParams();
  if (params.status) q.set('status', params.status);
  if (params.from)   q.set('from',   params.from);
  if (params.to)     q.set('to',     params.to);
  q.set('page', params.page || 0);
  q.set('size', params.size || 50);
  return api.get(`/api/surveyor/submissions?${q.toString()}`);
};

// ── Today's submissions ───────────────────────────────────────────────────────
export const getTodaySubmissions = () =>
  api.get('/api/surveyor/submissions/today?size=50');

// ── Single submission ─────────────────────────────────────────────────────────
export const getSubmissionById = (id) =>
  api.get(`/api/surveyor/submissions/${id}`);