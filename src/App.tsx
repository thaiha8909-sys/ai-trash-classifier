/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import WasteClassifier from './components/WasteClassifier';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100 p-4 md:p-6">
      <header className="flex justify-between items-center mb-8 max-w-6xl mx-auto w-full px-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-11.8 8.38 8.38 0 0 1 3.8.9"/><path d="M22 4s-1 1-4 1-4-1-4-1"/><path d="M22 2v4h-4"/><path d="m21 13-9-9"/></svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white uppercase">EcoScan <span className="text-emerald-500">v4.2</span></h1>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-[0.2em]">Waste Research Interface</p>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          <div className="hidden md:flex px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] font-bold uppercase tracking-tighter items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Phân tích trực tuyến
          </div>
          <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto">
        <WasteClassifier />
      </main>

      <footer className="mt-12 py-8 border-t border-zinc-900 max-w-6xl mx-auto w-full">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <div>
            <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest">© 2026 EcoScan Global Research</p>
          </div>
          <div className="flex gap-6 opacity-30 grayscale items-center">
             <span className="text-[10px] font-bold uppercase tracking-tighter">Circular Economy Standard</span>
             <span className="text-[10px] font-bold uppercase tracking-tighter">AI-Enabled Laboratory</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
