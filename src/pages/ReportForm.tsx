import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ShieldAlert, Upload, X, AlertCircle } from 'lucide-react';

const REPORT_TYPES = ['Emergency', 'Unsafe Act', 'Safety Violation', 'Safety Observation', 'Near Miss'] as const;
const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'] as const;

export const ReportForm: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [reportType, setReportType] = useState<typeof REPORT_TYPES[number] | ''>('');
  const [severity, setSeverity] = useState<typeof SEVERITIES[number]>('Medium');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  // Status states
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // File change handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];

    // File size validation (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo exceeds the maximum size limit of 5MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Reset error if file is valid
    setError(null);
    setPhoto(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Remove photo handler
  const handleRemovePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Form submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) {
      setError('Company name is required.');
      return;
    }
    if (!reportType) {
      setError('Please select a report type.');
      return;
    }
    if (!description.trim()) {
      setError('Please provide a description of the incident.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      let photoUrl: string | null = null;

      // 1. Upload photo to Supabase Storage if present
      if (photo) {
        const fileExt = photo.name.split('.').pop();
        const randId = Math.random().toString(36).substring(2, 15);
        const fileName = `${Date.now()}-${randId}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('safegate-photos')
          .upload(fileName, photo, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Failed to upload photo: ${uploadError.message}`);
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('safegate-photos')
          .getPublicUrl(fileName);

        photoUrl = urlData.publicUrl;
      }

      // Helper to generate reference number: SG-YYYYMMDD-XXXX
      const generateRefNumber = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const dateStr = `${year}${month}${day}`;
        
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let randStr = '';
        for (let i = 0; i < 4; i++) {
          randStr += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        return `SG-${dateStr}-${randStr}`;
      };

      // 2. Insert report row
      const referenceNumber = generateRefNumber();
      const submissionTime = new Date().toISOString();

      const { error: dbError } = await supabase
        .from('reports')
        .insert([
          {
            reference_number: referenceNumber,
            name: name.trim() || null,
            company: company.trim(),
            report_type: reportType,
            description: description.trim(),
            severity,
            photo_url: photoUrl,
            status: 'SUBMITTED',
            created_at: submissionTime,
            updated_at: submissionTime,
          },
        ]);

      if (dbError) {
        throw dbError;
      }

      // 3. Navigate to success page
      const queryParams = new URLSearchParams({
        ref: referenceNumber,
        time: new Date(submissionTime).getTime().toString(),
      });
      navigate(`/success?${queryParams.toString()}`);
    } catch (err: any) {
      console.error('Submission error:', err);
      setError(err.message || 'An error occurred during submission. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      {/* Container */}
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Header Branding */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm mb-3">
            <ShieldAlert className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">SafeGate Lite</h1>
          <p className="mt-1 text-sm text-emerald-100 font-medium">Public Safety Reporting Portal</p>
        </div>

        {/* Form area */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs sm:text-sm text-blue-800 leading-relaxed">
            Use this form to quickly report unsafe conditions, safety observations, hazards, or incidents. Your report will be routed to a responder immediately.
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-sm text-rose-700 flex items-start space-x-2 animate-shake">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Form Fields */}
          <div className="space-y-4">
            {/* Company (Required) */}
            <div>
              <label htmlFor="company" className="block text-sm font-semibold text-slate-700 mb-1">
                Company / Contractor <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                id="company"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Apex Logistics, Summit Corp"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm"
              />
            </div>

            {/* Name (Optional) */}
            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-1">
                Your Name <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Leave blank to report anonymously"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm"
              />
            </div>

            {/* Report Type (Required) */}
            <div>
              <label htmlFor="reportType" className="block text-sm font-semibold text-slate-700 mb-1">
                Safety Incident / Report Type <span className="text-rose-500">*</span>
              </label>
              <select
                id="reportType"
                required
                value={reportType}
                onChange={(e) => setReportType(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm bg-white"
              >
                <option value="" disabled>Select report type...</option>
                {REPORT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Severity (Optional) */}
            <div>
              <label htmlFor="severity" className="block text-sm font-semibold text-slate-700 mb-1">
                Estimated Severity
              </label>
              <div className="grid grid-cols-4 gap-2">
                {SEVERITIES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSeverity(s)}
                    className={`py-2 px-1 text-xs font-semibold rounded-lg border text-center transition-all ${
                      severity === s
                        ? s === 'Critical'
                          ? 'bg-rose-500 border-rose-500 text-white'
                          : s === 'High'
                          ? 'bg-orange-500 border-orange-500 text-white'
                          : s === 'Medium'
                          ? 'bg-sky-500 border-sky-500 text-white'
                          : 'bg-slate-700 border-slate-700 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Description (Required) */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-slate-700 mb-1">
                Describe the Incident / Hazard <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="description"
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Please provide details about location, equipment, unsafe conditions, or immediate actions taken..."
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm resize-none"
              ></textarea>
            </div>

            {/* Photo Upload (Optional) */}
            <div>
              <span className="block text-sm font-semibold text-slate-700 mb-1">
                Upload Photo <span className="text-slate-400 font-normal">(Optional, max 5MB)</span>
              </span>

              {!photoPreview ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl py-6 px-4 hover:bg-slate-50/50 cursor-pointer transition-all hover:border-emerald-500 group"
                >
                  <Upload className="h-8 w-8 text-slate-400 group-hover:text-emerald-500 transition-colors mb-2" />
                  <span className="text-xs font-semibold text-slate-600 group-hover:text-slate-800 transition-colors">
                    Click to upload safety photo
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1">PNG, JPG, or WEBP up to 5MB</span>
                </div>
              ) : (
                <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-50 max-h-48 flex items-center justify-center p-2">
                  <img src={photoPreview} alt="Preview" className="max-h-40 rounded-lg object-contain shadow-sm" />
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="absolute top-2 right-2 h-7 w-7 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white flex items-center justify-center transition-colors shadow-md"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                id="photo"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-md shadow-emerald-500/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 disabled:opacity-50 transition-all select-none hover:-translate-y-[1px] active:translate-y-0"
          >
            {submitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting Report...
              </>
            ) : (
              'Submit Report'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
