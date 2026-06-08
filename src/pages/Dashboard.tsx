import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Header } from '../components/Header';
import { StatusBadge } from '../components/StatusBadge';
import { SeverityBadge } from '../components/SeverityBadge';
import { 
  BarChart3, 
  CheckCircle, 
  AlertOctagon, 
  Clock, 
  Search, 
  Download, 
  RefreshCw,
  SlidersHorizontal,
  Eye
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

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: dbError } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (dbError) throw dbError;
      setReports(data || []);
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(err.message || 'An error occurred while fetching reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Compute metrics
  const totalCount = reports.length;
  const openCount = reports.filter(r => ['SUBMITTED', 'RECEIVED', 'IN_PROGRESS'].includes(r.status.toUpperCase())).length;
  const resolvedCount = reports.filter(r => r.status.toUpperCase() === 'RESOLVED').length;
  const emergencyCount = reports.filter(r => r.report_type === 'Emergency').length;

  // Filtered reports
  const filteredReports = reports.filter((report) => {
    const matchesSearch = 
      report.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.reference_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (report.name && report.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'All' || report.status.toUpperCase() === statusFilter.toUpperCase();
    const matchesType = typeFilter === 'All' || report.report_type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Reset filters
  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setTypeFilter('All');
  };

  // Export to CSV utility
  const handleExportCSV = () => {
    if (filteredReports.length === 0) return;

    // CSV Headers
    const headers = [
      'Reference Number',
      'Reporter Name',
      'Company',
      'Report Type',
      'Severity',
      'Status',
      'Description',
      'Photo URL',
      'Created At'
    ];

    // Map reports to rows
    const rows = filteredReports.map(r => [
      r.reference_number,
      r.name || 'Anonymous',
      `"${r.company.replace(/"/g, '""')}"`,
      r.report_type,
      r.severity,
      r.status,
      `"${r.description.replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      r.photo_url || 'None',
      new Date(r.created_at).toLocaleString()
    ]);

    // Construct CSV String
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `SafeGate_Reports_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page title and refresh */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Safety Reports Portal</h1>
            <p className="mt-1 text-sm text-slate-500">Monitor, filter, and resolve worksite incidents.</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={fetchReports}
              disabled={loading}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 select-none cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
              <span className="ml-2 hidden sm:inline">Refresh Data</span>
            </button>
            <button
              onClick={handleExportCSV}
              disabled={filteredReports.length === 0}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-emerald-600 px-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 select-none cursor-pointer shadow-sm shadow-emerald-600/10"
            >
              <Download className="h-4 w-4" />
              <span className="ml-2">Export CSV</span>
            </button>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Reports */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Reports</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '...' : totalCount}</p>
            </div>
          </div>

          {/* Open Reports */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Open Incidents</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '...' : openCount}</p>
            </div>
          </div>

          {/* Resolved Reports */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Resolved</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '...' : resolvedCount}</p>
            </div>
          </div>

          {/* Emergency Reports */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 col-span-2 lg:col-span-1">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
              <AlertOctagon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Emergencies</p>
              <p className="text-2xl font-bold text-rose-600">{loading ? '...' : emergencyCount}</p>
            </div>
          </div>
        </div>

        {/* Filter panel */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div className="flex items-center space-x-2 text-slate-800 font-semibold text-sm">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <span>Filter & Search</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                placeholder="Search company or reference..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-slate-900 placeholder-slate-400 focus:border-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-800 text-sm bg-slate-50/50"
              />
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2 text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-800 text-sm bg-white"
              >
                <option value="All">All Statuses</option>
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="RECEIVED">RECEIVED</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="RESOLVED">RESOLVED</option>
              </select>
            </div>

            {/* Type Filter */}
            <div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2 text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-800 text-sm bg-white"
              >
                <option value="All">All Report Types</option>
                <option value="Emergency">Emergency</option>
                <option value="Unsafe Act">Unsafe Act</option>
                <option value="Safety Violation">Safety Violation</option>
                <option value="Safety Observation">Safety Observation</option>
                <option value="Near Miss">Near Miss</option>
              </select>
            </div>
          </div>

          {(searchTerm || statusFilter !== 'All' || typeFilter !== 'All') && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                Found <span className="font-semibold text-slate-700">{filteredReports.length}</span> reports matching filters.
              </span>
              <button
                onClick={handleResetFilters}
                className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* Database Errors */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-sm text-rose-700 flex items-start space-x-2">
            <AlertOctagon className="h-5 w-5 shrink-0 mt-0.5 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Main List Area */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex flex-col items-center justify-center space-y-4">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-800"></div>
            <p className="text-sm text-slate-500 font-medium">Loading reports...</p>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center">
            <p className="text-slate-400 font-semibold mb-2">No Reports Found</p>
            <p className="text-sm text-slate-400">Try adjusting your filters or search terms.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/55 text-xs font-bold uppercase tracking-wider text-slate-500 select-none">
                    <th className="py-4 px-6">Reference</th>
                    <th className="py-4 px-6">Type</th>
                    <th className="py-4 px-6">Severity</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6">Company</th>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {filteredReports.map((report) => (
                    <tr 
                      key={report.id} 
                      className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                      onClick={() => navigate(`/report/${report.id}`)}
                    >
                      <td className="py-4 px-6 font-mono font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                        {report.reference_number}
                      </td>
                      <td className="py-4 px-6 font-medium text-slate-800">{report.report_type}</td>
                      <td className="py-4 px-6">
                        <SeverityBadge severity={report.severity} />
                      </td>
                      <td className="py-4 px-6">
                        <StatusBadge status={report.status} />
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-medium">{report.company}</td>
                      <td className="py-4 px-6 text-slate-500">
                        {new Date(report.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => navigate(`/report/${report.id}`)}
                          className="inline-flex h-8 items-center justify-center rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 px-3 text-xs font-bold transition-all border border-slate-100 cursor-pointer"
                        >
                          <Eye className="mr-1 h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block md:hidden space-y-4">
              {filteredReports.map((report) => (
                <div
                  key={report.id}
                  onClick={() => navigate(`/report/${report.id}`)}
                  className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:border-slate-300 transition-all space-y-4 active:bg-slate-50/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-extrabold text-sm text-slate-900">{report.reference_number}</span>
                    <StatusBadge status={report.status} />
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Report Info</p>
                    <p className="text-sm font-semibold text-slate-800">{report.report_type}</p>
                    <p className="text-sm text-slate-600 font-medium">Company: {report.company}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                    <SeverityBadge severity={report.severity} />
                    <span className="text-xs text-slate-400">
                      {new Date(report.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
};
