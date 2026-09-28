import React, { useState, useRef } from 'react';
import { Lead } from '../../types/database';
import { X, Upload, FileText, CheckCircle2, AlertCircle, Download, ArrowRight } from 'lucide-react';

interface LeadImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (leads: Array<Omit<Lead, 'id' | 'created_at' | 'updated_at'>>) => Promise<number>;
}

export const LeadImportModal: React.FC<LeadImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [parsedLeads, setParsedLeads] = useState<Array<Omit<Lead, 'id' | 'created_at' | 'updated_at'>>>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [successCount, setSuccessCount] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setParseError(null);
    setSuccessCount(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) throw new Error('File content is empty.');

        if (file.name.endsWith('.json')) {
          parseJson(text);
        } else {
          parseCsv(text);
        }
      } catch (err: any) {
        setParseError(err?.message || 'Failed to parse file. Please verify CSV/JSON formatting.');
        setParsedLeads([]);
      }
    };
    reader.onerror = () => setParseError('Error reading file from device.');
    reader.readAsText(file);
  };

  const parseJson = (text: string) => {
    const rawData = JSON.parse(text);
    if (!Array.isArray(rawData)) throw new Error('JSON file must contain an array of lead objects.');

    const leads: Array<Omit<Lead, 'id' | 'created_at' | 'updated_at'>> = rawData
      .filter((item) => item.name && item.phone)
      .map((item) => ({
        name: String(item.name).trim(),
        phone: String(item.phone).replace(/[^0-9]/g, ''),
        village: item.village || 'Theog',
        orchard_name: item.orchard_name || null,
        crop_type: item.crop_type || 'Apple',
        land_size_acres: Number(item.land_size_acres) || 0,
        stage: 'NEW',
        source: item.source || 'FILE_IMPORT',
        expected_value: Number(item.expected_value) || 25000,
        notes: item.notes || null,
        is_active: true,
      }));

    if (leads.length === 0) throw new Error('No valid leads with both Name and Phone were found in the JSON file.');
    setParsedLeads(leads);
  };

  const parseCsv = (text: string) => {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length < 2) throw new Error('CSV must contain a header row and at least one lead data row.');

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/"/g, ''));
    const nameIdx = headers.findIndex((h) => h.includes('name'));
    const phoneIdx = headers.findIndex((h) => h.includes('phone') || h.includes('mobile'));
    const villageIdx = headers.findIndex((h) => h.includes('village') || h.includes('location'));
    const orchardIdx = headers.findIndex((h) => h.includes('orchard'));
    const acresIdx = headers.findIndex((h) => h.includes('acre') || h.includes('size'));
    const cropIdx = headers.findIndex((h) => h.includes('crop'));
    const valIdx = headers.findIndex((h) => h.includes('value') || h.includes('amount'));

    if (nameIdx === -1 || phoneIdx === -1) {
      throw new Error('CSV header must contain "Name" and "Phone" columns.');
    }

    const leads: Array<Omit<Lead, 'id' | 'created_at' | 'updated_at'>> = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      const name = cols[nameIdx];
      const phone = cols[phoneIdx]?.replace(/[^0-9]/g, '');

      if (name && phone && phone.length >= 10) {
        leads.push({
          name,
          phone,
          village: villageIdx !== -1 ? cols[villageIdx] || 'Theog' : 'Theog',
          orchard_name: orchardIdx !== -1 ? cols[orchardIdx] || null : null,
          land_size_acres: acresIdx !== -1 ? Number(cols[acresIdx]) || 0 : 0,
          crop_type: cropIdx !== -1 ? cols[cropIdx] || 'Apple' : 'Apple',
          expected_value: valIdx !== -1 ? Number(cols[valIdx]) || 25000 : 25000,
          stage: 'NEW',
          source: 'FILE_IMPORT',
          notes: 'Imported from contact list',
          is_active: true,
        });
      }
    }

    if (leads.length === 0) {
      throw new Error('No valid leads with 10-digit phone numbers found in the CSV rows.');
    }
    setParsedLeads(leads);
  };

  const downloadSampleCsv = () => {
    const sample = `Name,Phone,Village,Orchard,Acres,Crop,Value\nMohan Singh,9816012345,Sandhu,Mohan Orchards,6,Apple,45000\nRajesh Verma,9816054321,Theog,Verma Valley,4,Apple High Density,60000\nSunil Sharma,9816099999,Narkanda,Hilltop,10,Cherry,30000`;
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'kanwar_leads_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmImport = async () => {
    if (parsedLeads.length === 0) return;
    setIsImporting(true);
    setParseError(null);
    try {
      const count = await onImport(parsedLeads);
      setSuccessCount(count);
      setTimeout(() => {
        onClose();
      }, 1400);
    } catch (err: any) {
      setParseError(err?.message || 'Import failed.');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-600/30 text-emerald-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">Bulk Upload Grower Leads</h3>
              <p className="text-xs text-slate-400">Import grower contacts from CSV or JSON files</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Download Sample */}
          <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
            <span className="text-slate-600 font-medium">Need the correct column format?</span>
            <button
              onClick={downloadSampleCsv}
              className="flex items-center gap-1.5 font-bold text-emerald-700 hover:text-emerald-800 bg-white px-3 py-1.5 rounded-lg border border-emerald-300 shadow-2xs hover:bg-emerald-50 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Sample CSV</span>
            </button>
          </div>

          {/* Upload Drop Zone / Phone Touch Button */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50/50 hover:bg-emerald-50/30 rounded-2xl p-6 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-2"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm">Tap here to choose file from phone or computer</p>
              <p className="text-xs text-slate-500 mt-0.5">Supports CSV or JSON lists (.csv, .json)</p>
            </div>
            {fileName && (
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full mt-2">
                📄 {fileName}
              </span>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.json,text/csv,application/json"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* Error Banner */}
          {parseError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Success Banner */}
          {successCount !== null && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Successfully imported {successCount} leads into the database!</span>
            </div>
          )}

          {/* Parsed Preview Table */}
          {parsedLeads.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Preview Validated Leads ({parsedLeads.length})</span>
                <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  Ready to Sync
                </span>
              </div>
              <div className="max-h-44 overflow-y-auto border border-slate-200 rounded-xl text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-100 text-slate-600 text-[11px] uppercase sticky top-0">
                    <tr>
                      <th className="py-2 px-3">Name</th>
                      <th className="py-2 px-3">Phone</th>
                      <th className="py-2 px-3">Village</th>
                      <th className="py-2 px-3">Acres</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {parsedLeads.slice(0, 15).map((l, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-semibold text-slate-900">{l.name}</td>
                        <td className="py-2 px-3 text-slate-600">{l.phone}</td>
                        <td className="py-2 px-3 text-slate-600">{l.village}</td>
                        <td className="py-2 px-3 text-slate-600">{l.land_size_acres || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsedLeads.length > 15 && (
                <p className="text-[11px] text-slate-400 text-center">
                  + {parsedLeads.length - 15} more rows will be imported
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-sm font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={parsedLeads.length === 0 || isImporting || successCount !== null}
            onClick={handleConfirmImport}
            className="w-full sm:w-auto px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <span>{isImporting ? 'Importing...' : `Confirm Import (${parsedLeads.length})`}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
