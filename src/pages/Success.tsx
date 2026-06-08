import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Calendar, Clipboard, ArrowRight, ShieldAlert } from 'lucide-react';

export const Success: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const refNumber = searchParams.get('ref') || 'SG-PENDING';
  const timestampRaw = searchParams.get('time');
  const timestamp = timestampRaw ? new Date(parseInt(timestampRaw, 10)) : new Date();

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden text-center p-8">
        {/* Animated Check */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 mb-6 border border-emerald-100 animate-bounce">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Report Submitted!</h1>
        <p className="mt-2 text-sm text-slate-500 leading-relaxed">
          Thank you for helping keep our worksite safe. Your report has been successfully recorded and sent to our safety responders.
        </p>

        {/* Metadata Card */}
        <div className="mt-8 bg-slate-50 border border-slate-100 rounded-xl p-5 text-left space-y-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <Clipboard className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Reference Number</p>
              <p className="text-base font-bold text-slate-800 tracking-tight font-mono">{refNumber}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Submission Time</p>
              <p className="text-sm font-semibold text-slate-700">
                {timestamp.toLocaleDateString()} {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>

        {/* Info notice */}
        <div className="mt-6 flex items-center space-x-2 text-xs text-slate-400 bg-slate-50/50 p-3 rounded-lg border border-dashed border-slate-100">
          <ShieldAlert className="h-4 w-4 text-slate-400 shrink-0" />
          <span className="text-left leading-normal">
            Please make a note of the reference number if you wish to follow up on this report with a safety responder.
          </span>
        </div>

        {/* Action Button */}
        <button
          onClick={() => navigate('/')}
          className="mt-8 w-full inline-flex items-center justify-center py-3 px-4 rounded-xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer select-none"
        >
          Submit Another Report
          <ArrowRight className="ml-2 h-4 w-4 text-slate-500" />
        </button>
      </div>
    </div>
  );
};
