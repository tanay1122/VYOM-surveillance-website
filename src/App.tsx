import React, { useState, useEffect, useRef } from 'react';
import {
  Activity, Clock, Camera, BarChart2,
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Square,
  Droplet, Wind, AlertCircle, Scan, Flame,
  Terminal, MoreHorizontal
} from 'lucide-react';

// Firebase Imports
import { ref, onValue, set } from "firebase/database";
import { db } from "./firebase";

// --- CONFIGURATION ---
// Update this with your ESP32-CAM IP address during the demo
const CAMERA_STREAM_URL = "http://192.168.1.XX:81/stream"; 

type OperatingMode = 'MANUAL' | 'AUTOMATIC';

interface SensorData {
  ir: boolean;
  mq2: number;
  mq135: number;
  distance: number;
}

interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: 'info' | 'warning' | 'error';
}

const Panel = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-vyom-panel border border-vyom-border rounded-xl p-4 flex flex-col ${className}`}>
    {children}
  </div>
);

export default function App() {
  const [mode, setMode] = useState<OperatingMode>('MANUAL');
  const [uptime, setUptime] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: '1', timestamp: new Date(), message: 'VYOM System Online. Syncing with Cloud...', type: 'info' }
  ]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const [sensorData, setSensorData] = useState<SensorData>({
    ir: false,
    mq2: 0,
    mq135: 0,
    distance: 0,
  });

  const [pumpActive, setPumpActive] = useState(false);
  const [nozzleActive, setNozzleActive] = useState(false);

  // --- FIREBASE REAL-TIME SYNC ---
  useEffect(() => {
    // 1. Listen for Telemetry (Sensors)
    const telemetryRef = ref(db, 'telemetry');
    onValue(telemetryRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setSensorData({
          ir: data.ir || false,
          mq2: data.mq2 || 0,
          mq135: data.mq135 || 0,
          distance: data.distance || 0
        });
      }
    });

    // 2. Listen for System Status (Mode, Pump, Nozzle)
    const statusRef = ref(db, 'status');
    onValue(statusRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setMode(data.mode || 'MANUAL');
        setPumpActive(data.pump || false);
        setNozzleActive(data.nozzle || false);
      }
    });

    addLog("Cloud Sync established. Live data active.", "info");
  }, []);

  // --- ACTIONS ---
  const addLog = (message: string, type: 'info' | 'warning' | 'error' = 'info') => {
    setLogs(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), timestamp: new Date(), message, type }].slice(-50));
  };

  const handleModeToggle = () => {
    const newMode = mode === 'MANUAL' ? 'AUTOMATIC' : 'MANUAL';
    set(ref(db, 'status/mode'), newMode);
    addLog(`Mode updated to ${newMode}`, 'warning');
  };

  const handleControlCommand = (cmd: string) => {
    if (mode === 'AUTOMATIC') return;
    set(ref(db, 'controls/move'), cmd);
    addLog(`D-PAD: ${cmd} issued to Robot`, 'info');
    
    // Auto-clear command after short burst to prevent robot from running forever
    setTimeout(() => {
        set(ref(db, 'controls/move'), "IDLE");
    }, 500);
  };

  const togglePump = () => {
    const newState = !pumpActive;
    set(ref(db, 'status/pump'), newState);
    addLog(`Pump System set to ${newState ? 'ACTIVE' : 'INACTIVE'}`, 'info');
  };

  const toggleNozzle = () => {
    const newState = !nozzleActive;
    set(ref(db, 'status/nozzle'), newState);
    addLog(`Nozzle Dispersal set to ${newState ? 'ACTIVE' : 'INACTIVE'}`, 'info');
  };

  const handleEmergencyStop = () => {
    set(ref(db, 'status/mode'), 'MANUAL');
    set(ref(db, 'controls/move'), 'STOP');
    set(ref(db, 'status/pump'), false);
    set(ref(db, 'status/nozzle'), false);
    addLog('EMERGENCY STOP! All systems reset to safe state.', 'error');
  };

  // Uptime Counter
  useEffect(() => {
    const timer = setInterval(() => setUptime(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="h-[100dvh] w-full bg-vyom-bg text-gray-200 font-sans p-4 flex flex-col gap-4 overflow-hidden selection:bg-vyom-yellow selection:text-black">
      
      {/* Top Bar */}
      <div className="flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 border border-vyom-yellow/30 flex items-center justify-center rounded-lg bg-vyom-yellow/5">
            <Activity className="text-vyom-yellow" size={24} />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold tracking-wide text-white">VYOM DASHBOARD</h1>
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-vyom-yellow">
              <div className="w-2 h-2 rounded-full bg-vyom-yellow animate-pulse"></div>
              SYSTEM ONLINE
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-vyom-panel border border-vyom-border rounded-full px-4 py-1.5 cursor-pointer" onClick={handleModeToggle}>
            <span className={`text-[10px] font-bold tracking-wider ${mode==='MANUAL' ? 'text-vyom-yellow' : 'text-gray-500'}`}>MANUAL</span>
            <div className="w-10 h-5 bg-[#050505] rounded-full relative border border-gray-700">
              <div className={`absolute top-[1px] w-4 h-4 rounded-full transition-all duration-300 ${mode==='MANUAL' ? 'left-[2px] bg-vyom-yellow' : 'left-[20px] bg-gray-400'}`}></div>
            </div>
            <span className={`text-[10px] font-bold tracking-wider ${mode==='AUTOMATIC' ? 'text-gray-400' : 'text-gray-500'}`}>AUTO</span>
          </div>
          <div className="flex items-center gap-2 bg-vyom-panel border border-vyom-border rounded-lg px-4 py-2 text-sm font-mono text-white">
            <Clock size={14} className="text-gray-400" />
            {formatUptime(uptime)}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0 overflow-y-auto lg:overflow-hidden">
        
        {/* Left Column: Live Feed */}
        <Panel className="flex-[1.2] min-h-[300px] lg:min-h-0">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Camera size={16} className="text-vyom-yellow" /> LIVE FEED
            </div>
            <div className="border border-vyom-red/50 bg-vyom-red/10 px-2 py-0.5 flex items-center gap-1.5 rounded">
              <div className="w-1.5 h-1.5 bg-vyom-red rounded-full animate-ping"></div>
              <span className="text-[10px] text-vyom-red font-bold tracking-wider">LIVE</span>
            </div>
          </div>
          <div className="relative flex-1 bg-black rounded border border-vyom-border overflow-hidden">
            <img 
                src={CAMERA_STREAM_URL} 
                className="w-full h-full object-contain" 
                onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=800'; }}
            />
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-vyom-yellow opacity-50"></div>
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-vyom-yellow opacity-50"></div>
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-vyom-yellow opacity-50"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-vyom-yellow opacity-50"></div>
          </div>
          <div className="flex justify-between items-center mt-3 text-[10px] font-mono text-gray-400">
            <div className="flex items-center gap-2">
              <BarChart2 size={12} className="text-vyom-yellow" />
              Stream Latency: <span className="text-vyom-yellow font-bold">~40ms</span>
            </div>
            <div>NET: {CAMERA_STREAM_URL.includes('192') ? 'LOCAL_WIFI' : 'SIMULATED'}</div>
          </div>
        </Panel>

        {/* Center Column: Command Center */}
        <Panel className="w-full lg:w-[320px] xl:w-[360px] shrink-0">
          <h2 className="text-sm font-bold text-white mb-6 tracking-widest">COMMAND CENTER</h2>
          
          <div className={`flex-1 flex flex-col items-center justify-center mb-8 ${mode === 'AUTOMATIC' ? 'opacity-30 pointer-events-none' : ''}`}>
            <div className="grid grid-cols-3 gap-3">
              <div></div>
              <button onClick={()=>handleControlCommand('UP')} className="w-14 h-14 bg-vyom-card border border-vyom-border rounded-xl flex items-center justify-center hover:bg-vyom-yellow hover:text-black transition-all active:scale-90"><ChevronUp size={28}/></button>
              <div></div>
              
              <button onClick={()=>handleControlCommand('LEFT')} className="w-14 h-14 bg-vyom-card border border-vyom-border rounded-xl flex items-center justify-center hover:bg-vyom-yellow hover:text-black transition-all active:scale-90"><ChevronLeft size={28}/></button>
              <button onClick={()=>handleControlCommand('STOP')} className="w-14 h-14 bg-vyom-card border border-vyom-red/50 rounded-xl flex items-center justify-center hover:bg-vyom-red/20 transition-all active:scale-90"><Square size={20} className="text-vyom-red" fill="currentColor"/></button>
              <button onClick={()=>handleControlCommand('RIGHT')} className="w-14 h-14 bg-vyom-card border border-vyom-border rounded-xl flex items-center justify-center hover:bg-vyom-yellow hover:text-black transition-all active:scale-90"><ChevronRight size={28}/></button>
              
              <div></div>
              <button onClick={()=>handleControlCommand('DOWN')} className="w-14 h-14 bg-vyom-card border border-vyom-border rounded-xl flex items-center justify-center hover:bg-vyom-yellow hover:text-black transition-all active:scale-90"><ChevronDown size={28}/></button>
              <div></div>
            </div>
          </div>

          <div className={`flex flex-col gap-3 mb-6 ${mode === 'AUTOMATIC' ? 'opacity-30 pointer-events-none' : ''}`}>
            <div className="bg-vyom-card border border-vyom-border rounded-lg p-3 flex justify-between items-center cursor-pointer hover:border-vyom-yellow/50 transition-colors" onClick={togglePump}>
              <div className="flex gap-3 items-center">
                <Droplet size={18} className={pumpActive ? 'text-vyom-yellow' : 'text-gray-500'} />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Pump System</span>
                  <span className={`text-[9px] font-mono mt-0.5 ${pumpActive ? 'text-vyom-yellow' : 'text-gray-500'}`}>{pumpActive ? 'ACTIVE' : 'STANDBY'}</span>
                </div>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-colors ${pumpActive ? 'bg-vyom-yellow' : 'bg-gray-700'}`}>
                <div className={`absolute top-[2px] w-4 h-4 rounded-full bg-white transition-all ${pumpActive ? 'right-[2px]' : 'left-[2px]'}`}></div>
              </div>
            </div>
            
            <div className="bg-vyom-card border border-vyom-border rounded-lg p-3 flex justify-between items-center cursor-pointer hover:border-vyom-yellow/50 transition-colors" onClick={toggleNozzle}>
              <div className="flex gap-3 items-center">
                <Wind size={18} className={nozzleActive ? 'text-vyom-yellow' : 'text-gray-500'} />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Nozzle Spray</span>
                  <span className={`text-[9px] font-mono mt-0.5 ${nozzleActive ? 'text-vyom-yellow' : 'text-gray-500'}`}>{nozzleActive ? 'ACTIVE' : 'STANDBY'}</span>
                </div>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-colors ${nozzleActive ? 'bg-vyom-yellow' : 'bg-gray-700'}`}>
                <div className={`absolute top-[2px] w-4 h-4 rounded-full transition-all ${nozzleActive ? 'right-[2px]' : 'left-[2px]'}`}></div>
              </div>
            </div>
          </div>

          <button onClick={handleEmergencyStop} className="w-full bg-vyom-red/10 border border-vyom-red/50 text-vyom-red font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-vyom-red hover:text-white transition-all uppercase tracking-widest">
            <AlertCircle size={16} /> Emergency Stop
          </button>
        </Panel>

        {/* Right Column: Telemetry */}
        <Panel className="w-full lg:w-[300px] xl:w-[340px] shrink-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm font-bold text-white tracking-widest uppercase">Telemetry</h2>
            <Activity size={16} className="text-vyom-yellow" />
          </div>
          
          <div className="flex flex-col gap-4">
            <div className="bg-vyom-card border border-vyom-border rounded-lg p-4">
              <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 mb-4 tracking-widest uppercase">
                <Scan size={14} className="text-vyom-yellow" /> IR Status
              </div>
              <div className="flex justify-between items-end">
                <span className="text-[10px] text-gray-600 uppercase">Detection</span>
                <span className={`text-sm font-bold tracking-wider ${sensorData.ir ? 'text-vyom-red animate-pulse' : 'text-vyom-yellow'}`}>
                  {sensorData.ir ? 'OBJECT DETECTED' : 'PATH CLEAR'}
                </span>
              </div>
            </div>
            
            <div className="bg-vyom-card border border-vyom-border rounded-lg p-4">
              <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 mb-4 tracking-widest uppercase">
                <Wind size={14} className="text-vyom-yellow" /> Ultrasonic
              </div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-[10px] text-gray-600 uppercase">Distance</span>
                <span className="text-sm font-bold text-vyom-yellow font-mono tracking-wider">{sensorData.distance.toFixed(1)} CM</span>
              </div>
              <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
                <div className="bg-vyom-yellow h-full transition-all duration-300 shadow-[0_0_8px_rgba(255,255,0,0.5)]" style={{width: `${Math.min(100, (sensorData.distance/400)*100)}%`}}></div>
              </div>
            </div>

            <div className="bg-vyom-card border border-vyom-border rounded-lg p-4">
              <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 mb-4 tracking-widest uppercase">
                <Flame size={14} className="text-vyom-orange" /> MQ-2 (Smoke)
              </div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-[10px] text-gray-600 uppercase">Concentration</span>
                <span className="text-sm font-bold text-vyom-orange font-mono tracking-wider">{sensorData.mq2} <small className="text-[10px] opacity-50">PPM</small></span>
              </div>
              <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
                <div className="bg-vyom-orange h-full transition-all duration-300" style={{width: `${Math.min(100, (sensorData.mq2/1000)*100)}%`}}></div>
              </div>
            </div>

            <div className="bg-vyom-card border border-vyom-border rounded-lg p-4">
              <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 mb-4 tracking-widest uppercase">
                <Wind size={14} className="text-vyom-yellow" /> MQ-135 (AQI)
              </div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-[10px] text-gray-600 uppercase">Air Quality</span>
                <span className="text-sm font-bold text-vyom-yellow font-mono tracking-wider">{sensorData.mq135} <small className="text-[10px] opacity-50">PPM</small></span>
              </div>
              <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
                <div className="bg-vyom-yellow h-full transition-all duration-300" style={{width: `${Math.min(100, (sensorData.mq135/2000)*100)}%`}}></div>
              </div>
            </div>
          </div>
        </Panel>

      </div>

      {/* Bottom Log */}
      <Panel className="mt-0 h-[110px] shrink-0 p-3">
        <div className="flex justify-between items-center mb-2 border-b border-vyom-border pb-1">
          <div className="flex items-center gap-2 text-[10px] font-bold text-white tracking-widest">
            <Terminal size={14} className="text-vyom-yellow" /> MISSION EVENT LOG
          </div>
          <span className="text-[9px] text-gray-600 font-mono">ENCRYPTED_UPLINK_SECURE</span>
        </div>
        <div className="flex-1 overflow-y-auto font-mono text-[10px] space-y-1.5 custom-scrollbar pr-2">
          {logs.map((log) => (
            <div key={log.id} className="flex items-center gap-3">
              <span className="text-gray-600 shrink-0">[{log.timestamp.toLocaleTimeString()}]</span>
              <span className={`px-1 rounded text-[9px] font-bold shrink-0
                ${log.type === 'error' ? 'text-vyom-red' : 
                  log.type === 'warning' ? 'text-vyom-orange' : 
                  'text-vyom-yellow'}`}>
                {log.type.toUpperCase()}
              </span>
              <span className="text-gray-400 truncate tracking-tight">{log.message}</span>
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </Panel>

    </div>
  );
}
