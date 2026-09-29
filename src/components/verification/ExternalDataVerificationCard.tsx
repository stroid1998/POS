import React, { useState } from 'react';
import {
  FileCheck2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FolderOpen,
  Calendar,
  Layers,
} from 'lucide-react';
import { verificationService, VerificationAuditReport } from '../../services/verificationService';

export const ExternalDataVerificationCard: React.FC = () => {
  const [report, setReport] = useState<VerificationAuditReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const handleRunAudit = async () => {
    setLoading(true);
    try {
      const res = await verificationService.runInventoryAudit();
      setReport(res);
    } catch (err) {
      console.error('Failed to run verification audit:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      setTimeout(() => {
        handleRunAudit();
      }, 500);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden space-y-5 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
              Phase 13: Knowledge Verification
            </span>
            <span className="text-xs text-slate-500 font-mono">data/extra/ directory</span>
          </div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-emerald-600" /> External Data Verification & Spray Schedules
          </h2>
          <p className="text-xs text-slate-500">
            Authenticate local inventory against Dr. YS Parmar UHF Nauni / HP State spray calendars and custom spreadsheets.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunAudit}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition active:scale-98 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Auditing Catalog...' : 'Run Inventory Audit'}
        </button>
      </div>

      {/* Dataset Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
              <FolderOpen className="w-4 h-4 text-emerald-600" />
              data/extra/apple_spray_schedule_2026.json
            </span>
            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-bold">
              Loaded
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Authoritative university spray schedule covering Scab, Mildew, and Defoliation stages.
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
              <FolderOpen className="w-4 h-4 text-emerald-600" />
              data/extra/fertilizer_dosage_guidelines.json
            </span>
            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-bold">
              Loaded
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Nutrient dosage matrices for apple trees (Basal, Pre-Bearing, and 10+ Yr Full Bearing).
          </p>
        </div>
      </div>

      {/* Custom Upload Dropzone Simulation */}
      <div className="p-4 bg-emerald-50/40 rounded-2xl border border-dashed border-emerald-300 flex flex-col items-center justify-center text-center space-y-2 py-6">
        <Layers className="w-8 h-8 text-emerald-600" />
        <div>
          <p className="text-xs font-bold text-slate-900">Upload Custom Advisory Dataset (JSON / CSV)</p>
          <p className="text-[11px] text-slate-500">
            Drop custom pesticide schedule or supplier price sheets for automated catalog verification
          </p>
        </div>
        <label className="cursor-pointer px-4 py-1.5 bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold transition shadow-xs">
          Select Custom File
          <input type="file" accept=".json,.csv" onChange={handleSimulateUpload} className="hidden" />
        </label>
        {uploadedFileName && (
          <span className="text-[11px] font-mono text-emerald-700">Imported: {uploadedFileName}</span>
        )}
      </div>

      {/* Audit Report Results (if generated) */}
      {report && (
        <div className="space-y-4 pt-2">
          {/* Top Score Strip */}
          <div className="p-4 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Store Inventory Readiness
              </span>
              <p className="text-xl font-black text-emerald-400 font-mono">
                {report.overallCoveragePercent}% University Schedule Stocked
              </p>
              <p className="text-xs text-slate-300">
                {report.totalChemicalsInStock} of {report.totalChemicalsRecommended} recommended formulations available in store
              </p>
            </div>

            <div className="w-full sm:w-48 bg-slate-800 rounded-full h-3 overflow-hidden">
              <div
                className="bg-emerald-500 h-3 rounded-full transition-all"
                style={{ width: `${report.overallCoveragePercent}%` }}
              />
            </div>
          </div>

          {/* Stage by stage breakdown */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" /> Phenological Stage Conformance Matrix
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {report.stages.map((st) => (
                <div key={st.stage_id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{st.stage_name}</span>
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      {st.coveragePercent}%
                    </span>
                  </div>

                  <div className="space-y-1 pt-1">
                    {st.options.map((opt) => (
                      <div
                        key={opt.chemical_name}
                        className="flex items-center justify-between text-[11px] py-1 border-b border-slate-200/60 last:border-none"
                      >
                        <span className="text-slate-700 font-medium">{opt.chemical_name}</span>
                        {opt.isStocked ? (
                          <span className="flex items-center gap-1 text-emerald-700 font-bold shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Stocked
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-amber-600 font-bold shrink-0">
                            <AlertTriangle className="w-3.5 h-3.5" /> Low / Unmatched
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
