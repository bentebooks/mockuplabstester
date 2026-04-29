
import React, { useState, useRef } from 'react';
import { Scene, Dimension, AppStatus, GenerationResult } from './types';
import { SCENES, DIMENSIONS } from './constants';
import { generateMockup } from './services/geminiService';

const LOADING_MESSAGES = [
  "Setting up the studio lighting...",
  "Calibrating the camera lens...",
  "Rendering environmental details...",
  "Analyzing product geometry...",
  "Optimizing cinematic highlights...",
  "Polishing final textures...",
  "Applying professional color grading..."
];

const BrandingLogo = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-lg">
    <path d="M20 2L36 11V29L20 38L4 29V11L20 2Z" fill="url(#paint0_linear)" fillOpacity="0.1"/>
    <path d="M20 2L36 11L20 20L4 11L20 2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d="M36 11V29L20 38V20L36 11Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d="M4 11V29L20 38V20L4 11Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
    <circle cx="20" cy="20" r="4" fill="white" className="animate-pulse"/>
    <defs>
      <linearGradient id="paint0_linear" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
        <stop stopColor="#3B82F6"/>
        <stop offset="1" stopColor="#818CF8"/>
      </linearGradient>
    </defs>
  </svg>
);

const App: React.FC = () => {
  const [selectedScene, setSelectedScene] = useState<Scene>(SCENES.find(s => s.id === 'breakthrough_surface') || SCENES[1]);
  const [selectedDimension, setSelectedDimension] = useState<Dimension>(DIMENSIONS[1]);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImage(event.target?.result as string);
        setResult(null);
        setStatus(AppStatus.IDLE);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const startGeneration = async () => {
    if (!uploadedImage) {
      setError("Please upload a product image first.");
      return;
    }

    setStatus(AppStatus.LOADING);
    setError(null);
    setLoadingMsgIdx(0);

    const interval = setInterval(() => {
      setLoadingMsgIdx(prev => (prev + 1) % LOADING_MESSAGES.length);
    }, 3000);

    try {
      const genResult = await generateMockup(uploadedImage, selectedScene, selectedDimension);
      setResult(genResult);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      setError(err.message || "Failed to generate mockup. Check your API key.");
      setStatus(AppStatus.ERROR);
    } finally {
      clearInterval(interval);
    }
  };

  const downloadImage = () => {
    if (result?.imageUrl) {
      const link = document.createElement('a');
      link.href = result.imageUrl;
      link.download = `MOCKUPLAB-${selectedScene.id}.png`;
      link.click();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#0f172a]">
      {/* Sidebar Controls */}
      <aside className="w-full lg:w-[440px] bg-[#1e293b]/50 backdrop-blur-xl border-r border-slate-800 p-8 lg:overflow-y-auto lg:h-screen flex flex-col shadow-2xl relative z-10">
        <header className="mb-10">
          <div className="flex items-center gap-4 mb-2">
            <BrandingLogo />
            <h1 className="heading-font text-3xl font-black tracking-tighter text-white">MOCKUPLAB</h1>
          </div>
          <p className="text-slate-400 text-[11px] font-bold uppercase tracking-[0.2em] ml-1">AI Product Photography Engine</p>
        </header>

        <div className="space-y-10 flex-1">
          {/* Step 1: Upload */}
          <section className="relative">
            <div className="flex items-center gap-3 mb-4">
              <span className="step-badge text-[10px] font-bold px-2.5 py-1 rounded-full text-white uppercase tracking-wider">Step 01</span>
              <label className="text-sm font-bold uppercase tracking-widest text-slate-200">Source Asset</label>
            </div>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`relative cursor-pointer border-2 border-dashed transition-all rounded-2xl p-4 aspect-[4/3] flex flex-col items-center justify-center gap-3 group ${uploadedImage ? 'border-blue-500/50 bg-blue-500/5' : 'border-slate-700 hover:border-blue-400 bg-[#1e293b]/50'}`}
            >
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
              {uploadedImage ? (
                <div className="w-full h-full relative overflow-hidden rounded-xl">
                  <img src={uploadedImage} alt="Product preview" className="w-full h-full object-contain" />
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-[2px]">
                    <span className="text-xs font-bold text-white uppercase tracking-widest bg-blue-600 px-3 py-1.5 rounded-lg shadow-xl">Replace Photo</span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center group-hover:bg-slate-700 transition-colors">
                    <svg className="w-7 h-7 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4v16m8-8H4" /></svg>
                  </div>
                  <p className="text-sm text-slate-400 font-medium">Click or drop product photo</p>
                </>
              )}
            </div>
          </section>

          {/* Step 2: Scene */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <span className="step-badge text-[10px] font-bold px-2.5 py-1 rounded-full text-white uppercase tracking-wider">Step 02</span>
              <label className="text-sm font-bold uppercase tracking-widest text-slate-200">Environmental Scene</label>
            </div>
            <div className="relative">
              <select 
                value={selectedScene.id}
                onChange={(e) => {
                  const s = SCENES.find(sc => sc.id === e.target.value);
                  if (s) setSelectedScene(s);
                }}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40 appearance-none text-slate-100 hover:bg-slate-700/80 transition-colors"
              >
                {SCENES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-blue-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>
            <div className="mt-3 p-3 bg-slate-900/50 rounded-lg border border-slate-800">
              <p className="text-[11px] text-slate-400 italic leading-relaxed">{selectedScene.description}</p>
            </div>
          </section>

          {/* Step 3: Ratio */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <span className="step-badge text-[10px] font-bold px-2.5 py-1 rounded-full text-white uppercase tracking-wider">Step 03</span>
              <label className="text-sm font-bold uppercase tracking-widest text-slate-200">Output Dimensions</label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {DIMENSIONS.map(d => (
                <button
                  key={d.id}
                  onClick={() => setSelectedDimension(d)}
                  className={`px-4 py-3 rounded-xl text-[11px] font-bold transition-all border ${selectedDimension.id === d.id ? 'bg-white text-slate-900 border-white shadow-xl shadow-white/5' : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-slate-200'}`}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-auto pt-8 border-t border-slate-800/50">
          {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-4 text-[11px] font-medium leading-relaxed">{error}</div>}
          
          <div className="flex items-center gap-3 mb-6">
             <span className="step-badge text-[10px] font-bold px-2.5 py-1 rounded-full text-white uppercase tracking-wider">Step 04</span>
             <label className="text-sm font-bold uppercase tracking-widest text-slate-200">Execute Production</label>
          </div>

          <button
            onClick={startGeneration}
            disabled={status === AppStatus.LOADING || !uploadedImage}
            className={`w-full py-5 rounded-2xl font-black heading-font tracking-widest uppercase flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] ${status === AppStatus.LOADING || !uploadedImage ? 'bg-slate-800 text-slate-600 cursor-not-allowed' : 'step-badge text-white hover:brightness-110 shadow-2xl shadow-blue-500/20'}`}
          >
            {status === AppStatus.LOADING ? (
              <>
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                Rendering Asset...
              </>
            ) : (
              'Start Studio Session'
            )}
          </button>

          {/* Footer Branding */}
          <footer className="mt-8 text-center pt-2">
            <a 
              href="https://www.facebook.com/themagneticmentordotcom/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-blue-400 transition-colors group inline-flex items-center gap-2"
            >
              Created by <span className="text-slate-400 group-hover:text-blue-300">The Magnetic Mentor</span>
              <svg className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
            </a>
          </footer>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-6 lg:p-16 flex items-center justify-center overflow-y-auto bg-studio-dots relative min-h-[600px]">
        {status === AppStatus.IDLE && !uploadedImage && (
          <div className="text-center max-w-lg mx-auto animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="mb-8 inline-flex p-10 bg-slate-800/40 rounded-[3rem] border border-slate-700/50 shadow-2xl relative group">
              <div className="absolute inset-0 bg-blue-500/5 rounded-[3rem] animate-pulse"></div>
              <svg className="w-20 h-20 text-slate-600 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
            <h2 className="heading-font text-5xl font-black mb-6 tracking-tighter text-white">Production <span className="text-blue-500 italic">Standby</span></h2>
            <p className="text-slate-400 text-lg font-medium leading-relaxed">The studio is offline. Upload your product photo and select an environment to begin rendering commercial assets.</p>
          </div>
        )}

        {status === AppStatus.LOADING && (
          <div className="text-center">
            <div className="relative w-72 h-72 mx-auto mb-10 flex items-center justify-center">
              <div className="absolute inset-0 border-2 border-blue-500/10 rounded-full scale-110"></div>
              <div className="absolute inset-0 border-[3px] border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
              <div className="w-60 h-60 overflow-hidden rounded-full flex items-center justify-center bg-slate-800 border border-slate-700 shadow-2xl">
                {uploadedImage && <img src={uploadedImage} alt="Processing" className="w-full h-full object-cover opacity-20 grayscale" />}
                <div className="absolute inset-0 bg-blue-500/5 animate-pulse"></div>
              </div>
            </div>
            <h3 className="heading-font text-3xl font-bold mb-4 text-white tracking-tight animate-in fade-in slide-in-from-bottom-2">{LOADING_MESSAGES[loadingMsgIdx]}</h3>
            <p className="text-blue-400 text-[11px] font-black uppercase tracking-[0.4em] animate-pulse">Commercial Synthesis in Progress</p>
          </div>
        )}

        {status === AppStatus.SUCCESS && result && (
          <div className="w-full max-w-6xl space-y-24 py-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {/* Main Result Section */}
            <section className="space-y-12">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-slate-800 pb-10">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                     <span className="w-10 h-[2px] bg-blue-500"></span>
                     <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-blue-400">Section 01 / Visual Asset</h3>
                  </div>
                  <h2 className="heading-font text-5xl md:text-6xl font-black tracking-tighter text-white">Commercial Render</h2>
                </div>
                
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setIsPreviewOpen(true)}
                    className="px-8 py-4.5 bg-slate-800 text-slate-100 font-bold rounded-2xl text-[11px] uppercase tracking-widest border border-slate-700 hover:bg-slate-700 hover:border-slate-500 transition-all flex items-center gap-2 shadow-xl"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    Full Preview
                  </button>
                  <button 
                    onClick={downloadImage}
                    className="px-8 py-4.5 step-badge text-white font-black rounded-2xl text-[11px] uppercase tracking-widest transition-all hover:scale-105 active:scale-95 flex items-center gap-2 shadow-2xl shadow-blue-500/30"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    Export UHD Photo
                  </button>
                </div>
              </div>

              <div className="bg-slate-900 rounded-[4rem] overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center p-8 md:p-16 relative group cursor-zoom-in" onClick={() => setIsPreviewOpen(true)}>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-50"></div>
                <img 
                  src={result.imageUrl} 
                  alt="Generated Mockup" 
                  className="max-h-[75vh] w-auto shadow-[0_60px_120px_rgba(0,0,0,0.9)] rounded-[2rem] relative z-10 transition-transform duration-1000 group-hover:scale-[1.03]"
                />
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 opacity-0 group-hover:opacity-100 transition-opacity bg-white text-black px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl">
                  Expand Preview
                </div>
              </div>
            </section>

            {/* Prompt Section */}
            <section className="space-y-12 border-t border-slate-800/50 pt-24">
              <div className="flex items-center gap-3">
                 <span className="w-10 h-[2px] bg-slate-600"></span>
                 <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Section 02 / Recreation Protocol</h3>
              </div>
              <div className="grid lg:grid-cols-2 gap-16 items-start">
                <div className="space-y-8">
                  <h2 className="heading-font text-5xl font-bold text-white tracking-tight">Image Blueprint</h2>
                  <p className="text-slate-400 text-lg leading-relaxed font-medium">
                    This cryptographic manifest captures the precise atmospheric, thermal, and spatial parameters of this production. Deploy this metadata in compatible rendering engines to reconstruct the visual DNA.
                  </p>
                  <div className="inline-flex items-center gap-4 p-4 bg-blue-500/5 rounded-2xl border border-blue-500/10">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center text-blue-400">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                    </div>
                    <span className="text-xs font-bold text-blue-300 uppercase tracking-widest">Protocol Verified & Encrypted</span>
                  </div>
                </div>
                <div className="bg-slate-900/50 border border-slate-800 rounded-[3rem] p-10 md:p-12 relative group hover:border-blue-500/30 transition-all shadow-inner">
                  <button 
                    onClick={() => navigator.clipboard.writeText(result.recreationPrompt)}
                    className="absolute top-10 right-10 p-4 bg-slate-800 border border-slate-700 rounded-2xl text-slate-400 hover:text-white hover:border-blue-400 transition-all shadow-2xl z-10"
                    title="Copy Blueprint"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  </button>
                  <div className="prose prose-invert max-w-none relative">
                    <pre className="whitespace-pre-wrap font-mono text-xs leading-loose text-slate-300 bg-transparent p-0 m-0 scrollbar-custom max-h-[500px] overflow-y-auto pr-6">
                      {result.recreationPrompt}
                    </pre>
                  </div>
                </div>
              </div>
            </section>

            {/* Final Branding Log */}
            <div className="pt-16 border-t border-slate-800/50 flex flex-col md:flex-row items-center justify-between gap-8 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
               <div className="flex items-center gap-4">
                 <BrandingLogo />
                 <span className="text-[11px] font-black uppercase tracking-[0.4em] text-white">MOCKUPLAB PRODUCTION SESSION — ID {Math.random().toString(36).substring(7).toUpperCase()}</span>
               </div>
               <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Secure Synthetic Photography Environment v4.0.1
               </div>
            </div>
          </div>
        )}
      </main>

      {/* Full Preview Modal Overlay */}
      {isPreviewOpen && result && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-12 animate-in fade-in duration-500 backdrop-blur-3xl bg-slate-950/90">
          <div className="absolute inset-0 cursor-zoom-out" onClick={() => setIsPreviewOpen(false)}></div>
          
          <button 
            onClick={() => setIsPreviewOpen(false)}
            className="absolute top-10 right-10 z-[110] p-5 bg-slate-800 border border-slate-700 rounded-full text-white hover:bg-slate-700 transition-all shadow-2xl hover:scale-110 active:scale-90"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          <div className="relative z-[105] w-full max-w-5xl flex flex-col items-center gap-12 animate-in zoom-in-95 duration-500">
            <div className="bg-slate-900 p-2 rounded-[2.5rem] shadow-[0_0_150px_rgba(59,130,246,0.2)]">
               <img 
                src={result.imageUrl} 
                alt="Full Preview Render" 
                className="max-h-[75vh] w-auto rounded-[2rem] shadow-2xl"
              />
            </div>
            
            <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
              <button 
                onClick={downloadImage}
                className="px-12 py-5 step-badge text-white font-black rounded-2xl text-xs uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 shadow-2xl flex items-center justify-center gap-3"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Confirm & Download
              </button>
              <button 
                onClick={() => setIsPreviewOpen(false)}
                className="px-12 py-5 bg-white/10 text-white font-bold rounded-2xl text-xs uppercase tracking-[0.2em] border border-white/20 hover:bg-white/20 transition-all backdrop-blur-md"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
