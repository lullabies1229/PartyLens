
import React, { useState, useEffect, useCallback } from 'react';
import { AppView, Moment, EventSession } from './types';
import CameraView from './components/CameraView';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [moments, setMoments] = useState<Moment[]>([]);
  const [isAutoPilot, setIsAutoPilot] = useState(true);
  const [session, setSession] = useState<EventSession | null>(null);
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Load sample data or session
  useEffect(() => {
    const saved = localStorage.getItem('party_session');
    if (saved) setSession(JSON.parse(saved));
  }, []);

  const handleCapture = useCallback((moment: Moment) => {
    setMoments(prev => [moment, ...prev]);
    setShowNotification(`✨ AI captured a ${moment.score > 90 ? 'Perfect' : 'Great'} moment!`);
    setTimeout(() => setShowNotification(null), 3000);
    
    // Auto-save to "cloud" (local storage for demo)
    if (session) {
      const updatedSession = { ...session, moments: [moment, ...session.moments] };
      setSession(updatedSession);
      localStorage.setItem('party_session', JSON.stringify(updatedSession));
    }
  }, [session]);

  const startEvent = () => {
    const newSession: EventSession = {
      id: Math.random().toString(36).substr(2, 9),
      name: "Epic Party 2024",
      participants: 5,
      moments: [],
      startTime: Date.now()
    };
    setSession(newSession);
    localStorage.setItem('party_session', JSON.stringify(newSession));
    setView(AppView.CAMERA);
  };

  const renderDashboard = () => (
    <div className="min-h-screen p-8 flex flex-col items-center justify-center gap-8">
      <div className="text-center space-y-4 max-w-lg">
        <h1 className="text-6xl font-black italic tracking-tighter bg-gradient-to-br from-purple-400 to-pink-600 bg-clip-text text-transparent">
          PartyLens<span className="text-white">AI</span>
        </h1>
        <p className="text-gray-400 text-lg">
          Transform your phone into a professional autonomous camera crew. Sync with friends for the ultimate multi-cam event.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        <button 
          onClick={startEvent}
          className="glass-panel p-8 rounded-3xl text-left group hover:border-purple-500/50 transition-all hover:scale-[1.02]"
        >
          <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center text-purple-400 mb-6 group-hover:scale-110 transition-transform">
            <i className="fa-solid fa-plus text-2xl"></i>
          </div>
          <h3 className="text-2xl font-bold mb-2">Create New Event</h3>
          <p className="text-gray-500">Start a smart session and invite other devices to join the multi-cam sync.</p>
        </button>

        <button className="glass-panel p-8 rounded-3xl text-left group hover:border-pink-500/50 transition-all hover:scale-[1.02]">
          <div className="w-16 h-16 bg-pink-500/20 rounded-2xl flex items-center justify-center text-pink-400 mb-6 group-hover:scale-110 transition-transform">
            <i className="fa-solid fa-qrcode text-2xl"></i>
          </div>
          <h3 className="text-2xl font-bold mb-2">Join Existing</h3>
          <p className="text-gray-500">Scan event QR code to sync your camera feed to the shared cloud album.</p>
        </button>
      </div>

      {session && (
        <div className="w-full max-w-4xl glass-panel p-6 rounded-3xl border-white/10">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-bold flex items-center gap-2">
              <i className="fa-solid fa-clock-rotate-left text-purple-400"></i>
              Active Session: {session.name}
            </h4>
            <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">Ongoing</span>
          </div>
          <button 
            onClick={() => setView(AppView.CAMERA)}
            className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-bold transition-all"
          >
            Resume Recording
          </button>
        </div>
      )}
    </div>
  );

  const renderMultiCam = () => (
    <div className="min-h-screen p-6 bg-[#0a0a0c]">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-black">MULTI-CAM NETWORK</h2>
          <p className="text-gray-500 text-sm">6 Active Devices Connected • Low Latency</p>
        </div>
        <button onClick={() => setView(AppView.CAMERA)} className="glass-panel px-6 py-2 rounded-full font-bold">
          Exit Multi-Cam
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="aspect-video relative rounded-2xl overflow-hidden glass-panel border-purple-500">
           <CameraView onCapture={handleCapture} isAutoPilot={isAutoPilot} />
           <div className="absolute top-4 left-4 px-3 py-1 bg-purple-600 text-white text-[10px] font-bold rounded uppercase">Main Feed (You)</div>
        </div>
        
        {/* Simulated Peer Feeds */}
        {[1, 2, 3, 4, 5].map(id => (
          <div key={id} className="aspect-video relative rounded-2xl overflow-hidden glass-panel group">
            <img src={`https://picsum.photos/seed/party${id}/800/450`} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="Peer Feed" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors" />
            <div className="absolute top-4 left-4 px-3 py-1 bg-white/20 text-white text-[10px] font-bold rounded uppercase backdrop-blur-md">Cam 0{id+1} • {id % 2 === 0 ? 'DJ Booth' : 'Dance Floor'}</div>
            <div className="absolute bottom-4 right-4 flex gap-2">
               <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
               <span className="text-[10px] font-bold">LIVE</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <button className="px-8 py-4 bg-white text-black font-black italic tracking-widest rounded-full hover:scale-105 transition-transform flex items-center gap-3">
          <i className="fa-solid fa-wand-magic-sparkles"></i>
          AI DIRECTOR: GENERATE REEL
        </button>
      </div>
    </div>
  );

  const renderGallery = () => (
    <div className="min-h-screen p-6">
      <header className="flex justify-between items-center mb-12">
        <h2 className="text-4xl font-black italic">SMART ALBUM</h2>
        <div className="flex gap-4">
          <button onClick={() => setView(AppView.CAMERA)} className="glass-panel w-12 h-12 rounded-full flex items-center justify-center">
             <i className="fa-solid fa-camera"></i>
          </button>
          <button onClick={() => setView(AppView.DASHBOARD)} className="glass-panel w-12 h-12 rounded-full flex items-center justify-center">
             <i className="fa-solid fa-house"></i>
          </button>
        </div>
      </header>

      <div className="columns-1 sm:columns-2 lg:columns-4 gap-6 space-y-6">
        {moments.map(m => (
          <div key={m.id} className="break-inside-avoid relative group rounded-3xl overflow-hidden border border-white/5 bg-white/5">
            <img src={m.imageUrl} alt={m.description} className="w-full h-auto" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-purple-500 text-white text-[10px] font-bold rounded">{m.score.toFixed(0)}% Score</span>
                <span className="text-[10px] text-white/60">{new Date(m.timestamp).toLocaleTimeString()}</span>
              </div>
              <p className="text-xs text-white/90 line-clamp-2 italic">{m.description}</p>
            </div>
          </div>
        ))}
        {moments.length === 0 && (
          <div className="col-span-full py-32 text-center text-gray-500">
             <i className="fa-solid fa-camera-retro text-5xl mb-4 block opacity-20"></i>
             <p>No AI moments captured yet. Start recording!</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-[#0a0a0c] text-white selection:bg-purple-500 selection:text-white">
      {/* Top Navigation Overlay */}
      {view !== AppView.DASHBOARD && (
        <div className="fixed top-0 left-0 right-0 z-50 p-6 flex justify-between items-center pointer-events-none">
          <div className="pointer-events-auto">
            {view === AppView.CAMERA && (
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsAutoPilot(!isAutoPilot)}
                  className={`px-6 py-2 rounded-full font-bold transition-all shadow-xl flex items-center gap-2 ${isAutoPilot ? 'bg-purple-600' : 'glass-panel text-white'}`}
                >
                  <i className={`fa-solid ${isAutoPilot ? 'fa-robot' : 'fa-hand'}`}></i>
                  {isAutoPilot ? 'AI PILOT ON' : 'MANUAL'}
                </button>
                <button 
                  onClick={() => setView(AppView.MULTICAM)}
                  className="glass-panel px-6 py-2 rounded-full font-bold flex items-center gap-2 hover:bg-white/10"
                >
                  <i className="fa-solid fa-tower-broadcast"></i>
                  MULTI-CAM
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 pointer-events-auto">
             <button 
               onClick={() => setView(AppView.GALLERY)}
               className="glass-panel h-12 w-12 rounded-full flex items-center justify-center relative hover:scale-110 transition-transform"
             >
                <i className="fa-solid fa-images"></i>
                {moments.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-pink-500 text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                    {moments.length}
                  </span>
                )}
             </button>
             <button onClick={() => setView(AppView.DASHBOARD)} className="glass-panel h-12 w-12 rounded-full flex items-center justify-center">
                <i className="fa-solid fa-xmark"></i>
             </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="h-screen w-screen overflow-y-auto">
        {view === AppView.DASHBOARD && renderDashboard()}
        {view === AppView.CAMERA && <CameraView onCapture={handleCapture} isAutoPilot={isAutoPilot} />}
        {view === AppView.MULTICAM && renderMultiCam()}
        {view === AppView.GALLERY && renderGallery()}
      </main>

      {/* Notifications */}
      {showNotification && (
        <div className="fixed bottom-32 left-1/2 -translate-x-1/2 z-[60] glass-panel px-6 py-3 rounded-full border-purple-500/50 flex items-center gap-3 animate-slide-up neon-glow">
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-ping" />
          <span className="text-sm font-medium">{showNotification}</span>
        </div>
      )}

      {/* Quick Menu (Bottom Bar) */}
      {view === AppView.CAMERA && (
        <div className="fixed bottom-6 left-6 flex flex-col gap-4">
          <div className="glass-panel p-2 rounded-2xl space-y-2">
             <button className="w-10 h-10 rounded-xl flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all">
                <i className="fa-solid fa-music"></i>
             </button>
             <button className="w-10 h-10 rounded-xl flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all">
                <i className="fa-solid fa-wand-magic-sparkles text-purple-400"></i>
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
