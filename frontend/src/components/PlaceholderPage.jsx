import { Layers } from 'lucide-react';

// Simple reusable placeholder shown for modules not built yet
export default function PlaceholderPage({ title, description, ownerNote }) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {description || 'This module is a placeholder ready for development.'}
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-blue-300 bg-blue-50/60 p-6">
        <div className="flex items-start gap-3">
          <Layers className="mt-0.5 h-5 w-5 text-blue-600" aria-hidden="true" />
          <div>
            <p className="font-semibold text-slate-900">Module Placeholder</p>
            <p className="mt-1 text-sm text-slate-600">
              {ownerNote || 'Add UI components and connect backend API calls here.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
