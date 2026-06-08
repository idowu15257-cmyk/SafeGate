import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Header } from '../components/Header';
import { StatusBadge } from '../components/StatusBadge';
import { SeverityBadge } from '../components/SeverityBadge';
import { 
  ArrowLeft, 
  Building, 
  User, 
  AlertCircle,
  Shield,
  Eye,
  X
} from 'lucide-react';

interface Report {
  id: string;
  reference_number: string;
  name: string | null;
  company: string;
  report_type: string;
  description: string;
  photo_url: string | null;
  status: string;
  severity: string;
  created_at: string;
  updated_at: string;
}

export const ReportDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form edit states
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  // Lightbox state
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const fetchReportDetails = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: dbError } = await supabase
        .from('reports')
        .select('*')
        .eq('id', id)
        .single();

      if (dbError) throw dbError;
      setReport(data);
      if (data) {
        setStatus(data.status);
        setSeverity(data.severity);
      }
    } catch (err: any) {
      console.error('Fetch detail error:', err);
      setError(err.message || 'Failed to fetch report details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportDetails();
  }, [id]);

  const handleUpdate = async (field: 'status' | 'severity', value: string) => {
    if (!id || !report) return;
    
    setUpdating(true);
    setUpdateSuccess(false);

    try {
      const updates = {
        [field]: value,
        updated_at: new Date().toISOString(),
      };

      const { error: updateError } = await supabase
        .from('reports')
        .update(updates)
        .eq('id', id);

      if (updateError) throw updateError;

      // Update local state
      setReport((prev) => prev ? { ...prev, ...updates } : null);
      if (field === 'status') setStatus(value);
      if (field === 'severity') setSeverity(value);
      
      setUpdateSuccess(true);
      setTimeout(() => setUpdateSuccess(false), 3000);
    } catch (err: any) {
      console.error('Update error:', err);
      setError(err.message || 'Failed to update report.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-800"></div>
          <p className="text-sm text-slate-500 font-medium">Loading report details...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        <div className="flex-1 max-w-md mx-auto flex flex-col items-center justify-center p-6 text-center space-y-6">
          <div className="h-12 w-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-100">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Failed to Load Report</h2>
            <p className="mt-1 text-sm text-slate-500">{error || 'The report does not exist or you do not have permission to view it.'}</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center justify-center rounded-xl bg-slate-800 text-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-900 transition-colors shadow-md"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        
        {/* Back navigation */}
        <div>
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center text-sm font-semibold text-slate-600 hover:text-slate-900 group cursor-pointer"
          >
            <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </button>
        </div>

        {/* Detail Title */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-mono">
                {report.reference_number}
              </h1>
              <StatusBadge status={report.status} />
              <SeverityBadge severity={report.severity} />
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Submitted on {new Date(report.created_at).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Main layout split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Side: Report details (description, photo) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Core Info */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-6">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-50 pb-3">Report Details</h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                
                {/* Company */}
                <div className="flex items-start space-x-3">
                  <Building className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Company</span>
                    <span className="text-sm font-semibold text-slate-800">{report.company}</span>
                  </div>
                </div>

                {/* Reporter */}
                <div className="flex items-start space-x-3">
                  <User className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Reporter</span>
                    <span className="text-sm font-semibold text-slate-800">
                      {report.name || <span className="text-slate-400 italic">Anonymous Visitor</span>}
                    </span>
                  </div>
                </div>

                {/* Report Type */}
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Report Type</span>
                    <span className="text-sm font-semibold text-slate-800">{report.report_type}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2 pt-4 border-t border-slate-50">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Hazard Description</span>
                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 whitespace-pre-wrap">
                  {report.description}
                </p>
              </div>
            </div>

            {/* Uploaded Photo container */}
            {report.photo_url && (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Attached Incident Photo</span>
                
                <div 
                  onClick={() => setIsLightboxOpen(true)}
                  className="relative rounded-xl border border-slate-100 overflow-hidden bg-slate-50 max-h-96 flex items-center justify-center p-2 cursor-zoom-in group"
                >
                  <img 
                    src={report.photo_url} 
                    alt="Safety Incident" 
                    className="max-h-80 rounded-lg object-contain shadow-sm group-hover:opacity-95 transition-opacity" 
                  />
                  <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100">
                    <div className="bg-white/95 text-slate-800 rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center shadow-md">
                      <Eye className="h-4 w-4 mr-1.5 text-slate-600" />
                      Click to Enlarge
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Side: Status Resolution & Actions */}
          <div className="space-y-6">
            
            {/* Status & Severity Resolution Controls */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-6">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-50 pb-3">Resolution Controls</h2>

              {/* Status Selector */}
              <div className="space-y-2">
                <label htmlFor="status-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Update Status
                </label>
                <select
                  id="status-select"
                  value={status}
                  disabled={updating}
                  onChange={(e) => handleUpdate('status', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm focus:border-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white disabled:opacity-50"
                >
                  <option value="SUBMITTED">SUBMITTED</option>
                  <option value="RECEIVED">RECEIVED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </div>

              {/* Severity Selector */}
              <div className="space-y-2">
                <label htmlFor="severity-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Adjust Severity
                </label>
                <select
                  id="severity-select"
                  value={severity}
                  disabled={updating}
                  onChange={(e) => handleUpdate('severity', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm focus:border-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white disabled:opacity-50"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              {/* Update confirmation notification banner */}
              {updateSuccess && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-800 flex items-center justify-center font-medium">
                  Changes saved successfully.
                </div>
              )}
            </div>

            {/* Activity History */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-2">Activity Timeline</h2>

              <div className="space-y-4 text-xs">
                
                {/* Created Date */}
                <div className="flex items-start space-x-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 mt-1.5 shrink-0"></div>
                  <div>
                    <span className="font-semibold text-slate-800">Report Logged</span>
                    <p className="text-[10px] text-slate-400">{new Date(report.created_at).toLocaleString()}</p>
                  </div>
                </div>

                {/* Updated Date */}
                <div className="flex items-start space-x-2">
                  <div className="h-2 w-2 rounded-full bg-indigo-500 mt-1.5 shrink-0"></div>
                  <div>
                    <span className="font-semibold text-slate-800">Last Action / Modification</span>
                    <p className="text-[10px] text-slate-400">{new Date(report.updated_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* LIGHTBOX MODAL OVERLAY */}
      {isLightboxOpen && report.photo_url && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm p-4 cursor-zoom-out"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div className="relative max-w-4xl w-full max-h-[90vh] flex items-center justify-center">
            {/* Close Button */}
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute -top-12 right-0 h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shadow-lg border border-white/10 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img 
              src={report.photo_url} 
              alt="Safety Incident Full Scale" 
              className="max-w-full max-h-[85vh] rounded-xl object-contain shadow-2xl" 
            />
          </div>
        </div>
      )}
    </div>
  );
};
