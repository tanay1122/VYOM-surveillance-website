import React, { useState, useEffect, useRef } from 'react';
import {
  Activity, Clock, Camera, BarChart2,
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Square,
  Droplet, Wind, AlertCircle, Scan, Flame,
  Terminal, MoreHorizontal
} from 'lucide-react';

const CAMERA_STREAM_URL = "https://images.unsplash.com/photo-1633526542795-dd71131b742e?auto=format&fit=crop&q=80&w=1200";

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
  const [uptime, setUptime] = useState(200);
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: '1', timestamp: new Date(), message: 'All systems operational. Awaiting commands.', type: 'info' }
  ]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const [sensorData, setSensorData] = useState<SensorData>({
    ir: false,
    mq2: 30, // 3.0%
    mq135: 1044, // 52.2%
    distance: 120.4,
  });

  const [pumpActive, setPumpActive] = useState(true);
  const [nozzleActive, setNozzleActive] = useState(false);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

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

  const addLog = (message: string, type: 'info' | 'warning' | 'error' = 'info') => {
    setLogs(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), timestamp: new Date(), message, type }].slice(-50));
  };

  const handleModeToggle = () => {
    const newMode = mode === 'MANUAL' ? 'AUTOMATIC' : 'MANUAL';
    setMode(newMode);
    addLog(`Mode switched to ${newMode}`, 'info');
    if (newMode === 'AUTOMATIC') {
      setPumpActive(false);
      setNozzleActive(false);
    }
  };

  const handleControlCommand = (cmd: string) => {
    if (mode === 'AUTOMATIC') return;
    addLog(`Command issued: ${cmd}`, 'info');
  };

  const handleEmergencyStop = () => {
    setMode('MANUAL');
    setPumpActive(false);
    setNozzleActive(false);
    addLog('EMERGENCY STOP ACTIVATED. All systems halted.', 'error');
  };

  // Simulate sensors
  useEffect(() => {
    const interval = setInterval(() => {
      setSensorData(prev => ({
        ...prev,
        mq2: Math.max(0, prev.mq2 + (Math.random() * 2 - 1)),
        mq135: Math.max(0, prev.mq135 + (Math.random() * 10 - 5)),
        distance: Math.max(5, prev.distance + (Math.random() * 2 - 1)),
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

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
              <div className="w-2 h-2 rounded-full bg-vyom-yellow"></div>
              SYSTEM ONLINE
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-vyom-panel border border-vyom-border rounded-full px-4 py-1.5 cursor-pointer" onClick={handleModeToggle}>
            <span className={`text-[10px] font-bold tracking-wider ${mode==='MANUAL' ? 'text-vyom-yellow' : 'text-gray-500'}`}>MANUAL</span>
            <div className="w-10 h-5 bg-[#050505] rounded-full relative border border-gray-700">
              <div className={`absolute top-[1px] w-4 h-4 rounded-full transition-all duration-300 ${mode==='MANUAL' ? 'left-[2px] bg-white' : 'left-[20px] bg-gray-400'}`}></div>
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
              <div className="w-1.5 h-1.5 bg-vyom-red rounded-full"></div>
              <span className="text-[10px] text-vyom-red font-bold tracking-wider">LIVE</span>
            </div>
          </div>
          <div className="relative flex-1 bg-black rounded border border-vyom-border overflow-hidden">
            <img src={CAMERA_STREAM_URL} className="w-full h-full object-cover opacity-60" />
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-vyom-yellow"></div>
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-vyom-yellow"></div>
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-vyom-yellow"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-vyom-yellow"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <div className="w-16 h-16 border border-vyom-yellow/30 rounded-full flex items-center justify-center">
                <div className="w-1 h-1 bg-vyom-yellow rounded-full"></div>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center mt-3 text-[10px] font-mono text-gray-400">
            <div className="flex items-center gap-2">
              <BarChart2 size={12} className="text-vyom-yellow" />
              Stream Latency: <span className="text-vyom-yellow font-bold">34ms</span>
            </div>
            <div>RES: 1080p / 60FPS</div>
          </div>
        </Panel>

        {/* Center Column: Command Center */}
        <Panel className="w-full lg:w-[320px] xl:w-[360px] shrink-0">
          <h2 className="text-sm font-bold text-white mb-6">COMMAND CENTER</h2>
          
          <div className={`flex-1 flex flex-col items-center justify-center mb-8 ${mode === 'AUTOMATIC' ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="grid grid-cols-3 gap-2">
              <div></div>
              <button className="w-12 h-12 bg-vyom-card border border-vyom-border rounded-lg flex items-center justify-center hover:bg-gray-800 transition-colors" onPointerDown={()=>handleControlCommand('UP')}><ChevronUp size={24}/></button>
              <div></div>
              
              <button className="w-12 h-12 bg-vyom-card border border-vyom-border rounded-lg flex items-center justify-center hover:bg-gray-800 transition-colors" onPointerDown={()=>handleControlCommand('LEFT')}><ChevronLeft size={24}/></button>
              <button className="w-12 h-12 bg-vyom-card border border-vyom-red/50 rounded-lg flex items-center justify-center hover:bg-vyom-red/20 transition-colors" onClick={()=>handleControlCommand('STOP')}><Square size={16} className="text-vyom-red" strokeWidth={3}/></button>
              <button className="w-12 h-12 bg-vyom-card border border-vyom-border rounded-lg flex items-center justify-center hover:bg-gray-800 transition-colors" onPointerDown={()=>handleControlCommand('RIGHT')}><ChevronRight size={24}/></button>
              
              <div></div>
              <button className="w-12 h-12 bg-vyom-card border border-vyom-border rounded-lg flex items-center justify-center hover:bg-gray-800 transition-colors" onPointerDown={()=>handleControlCommand('DOWN')}><ChevronDown size={24}/></button>
              <div></div>
            </div>
          </div>

          <div className={`flex flex-col gap-3 mb-6 ${mode === 'AUTOMATIC' ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="bg-vyom-card border border-vyom-border rounded-lg p-3 flex justify-between items-center cursor-pointer" onClick={()=>setPumpActive(!pumpActive)}>
              <div className="flex gap-3 items-center">
                <Droplet size={18} className={pumpActive ? 'text-vyom-yellow' : 'text-gray-500'} />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white">PUMP SYSTEM</span>
                  <span className="text-[10px] text-gray-500 font-mono mt-0.5">Fluid delivery</span>
                </div>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-colors ${pumpActive ? 'bg-vyom-yellow' : 'bg-gray-700'}`}>
                <div className={`absolute top-[2px] w-4 h-4 rounded-full bg-white transition-all ${pumpActive ? 'right-[2px]' : 'left-[2px]'}`}></div>
              </div>
            </div>
            
            <div className="bg-vyom-card border border-vyom-border rounded-lg p-3 flex justify-between items-center cursor-pointer" onClick={()=>setNozzleActive(!nozzleActive)}>
              <div className="flex gap-3 items-center">
                <Wind size={18} className={nozzleActive ? 'text-vyom-yellow' : 'text-gray-500'} />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white">NOZZLE ACTIVATION</span>
                  <span className="text-[10px] text-gray-500 font-mono mt-0.5">Dispersal array</span>
                </div>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-colors ${nozzleActive ? 'bg-white' : 'bg-gray-700'}`}>
                <div className={`absolute top-[2px] w-4 h-4 rounded-full transition-all ${nozzleActive ? 'right-[2px] bg-gray-900' : 'left-[2px] bg-white'}`}></div>
              </div>
            </div>
          </div>

          <button onClick={handleEmergencyStop} className="w-full bg-stripes-red border border-vyom-red/50 text-vyom-red font-bold text-sm py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-vyom-red hover:text-white transition-colors">
            <AlertCircle size={16} /> EMERGENCY STOP
          </button>
        </Panel>

        {/* Right Column: Telemetry */}
        <Panel className="w-full lg:w-[300px] xl:w-[340px] shrink-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm font-bold text-white">TELEMETRY & SENSORS</h2>
            <Activity size={16} className="text-vyom-yellow" />
          </div>
          
          <div className="flex flex-col gap-4">
            <div className="bg-vyom-card border border-vyom-border rounded-lg p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold text-white mb-4 tracking-wider">
                <Scan size={14} className="text-vyom-yellow" /> IR SENSOR
              </div>
              <div className="flex justify-between items-end">
                <span className="text-[11px] text-gray-400">Status</span>
                <span className={`text-sm font-bold tracking-wider ${sensorData.ir ? 'text-vyom-red' : 'text-vyom-yellow'}`}>
                  {sensorData.ir ? 'OBSTACLE' : 'CLEAR'}
                </span>
              </div>
            </div>
            
            <div className="bg-vyom-card border border-vyom-border rounded-lg p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold text-white mb-4 tracking-wider">
                <Wind size={14} className="text-vyom-yellow" /> ULTRASONIC
              </div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-[11px] text-gray-400">Distance</span>
                <span className="text-sm font-bold text-vyom-yellow font-mono tracking-wider">{sensorData.distance.toFixed(1)} CM</span>
              </div>
              <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-vyom-yellow h-full transition-all duration-300" style={{width: `${Math.min(100, (sensorData.distance/400)*100)}%`}}></div>
              </div>
            </div>

            <div className="bg-vyom-card border border-vyom-border rounded-lg p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold text-white mb-4 tracking-wider">
                <Flame size={14} className="text-vyom-orange" /> MQ-2 (SMOKE)
              </div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-[11px] text-gray-400">Concentration</span>
                <span className="text-sm font-bold text-vyom-yellow font-mono tracking-wider">{((sensorData.mq2/1000)*100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-vyom-yellow h-full transition-all duration-300" style={{width: `${Math.min(100, (sensorData.mq2/1000)*100)}%`}}></div>
              </div>
            </div>

            <div className="bg-vyom-card border border-vyom-border rounded-lg p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold text-white mb-4 tracking-wider">
                <Wind size={14} className="text-vyom-yellow" /> MQ-135 (AQI)
              </div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-[11px] text-gray-400">PPM Ratio</span>
                <span className="text-sm font-bold text-vyom-yellow font-mono tracking-wider">{((sensorData.mq135/2000)*100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-vyom-yellow h-full transition-all duration-300" style={{width: `${Math.min(100, (sensorData.mq135/2000)*100)}%`}}></div>
              </div>
            </div>
          </div>
        </Panel>

      </div>

      {/* Bottom Log */}
      <Panel className="mt-0 h-[100px] shrink-0 p-3">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2 text-[11px] font-bold text-white tracking-widest">
            <span className="font-mono">{'>_'}</span> SYSTEM EVENT LOG
          </div>
          <MoreHorizontal size={14} className="text-gray-500" />
        </div>
        <div className="flex-1 overflow-y-auto font-mono text-[10px] lg:text-[11px] space-y-1.5 custom-scrollbar pr-2">
          {logs.map((log) => (
            <div key={log.id} className="flex items-center gap-3">
              <span className="text-gray-500 shrink-0">{log.timestamp.toTimeString().split(' ')[0]} {log.timestamp.getMilliseconds().toString().padStart(3, '0')}</span>
              <span className={`px-1.5 py-0.5 rounded text-[9px] lg:text-[10px] font-bold shrink-0
                ${log.type === 'error' ? 'bg-vyom-red/20 text-vyom-red' : 
                  log.type === 'warning' ? 'bg-vyom-orange/20 text-vyom-orange' : 
                  'bg-vyom-yellow/20 text-vyom-yellow'}`}>
                [ {log.type === 'error' ? 'ERR' : log.type === 'warning' ? 'WRN' : 'OK '} ]
              </span>
              <span className="text-gray-300 truncate">{log.message}</span>
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </Panel>

    </div>
  );
}
