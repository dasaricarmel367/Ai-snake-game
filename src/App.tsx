/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [hexDump, setHexDump] = useState<string[]>([]);

  useEffect(() => {
    const generateHex = () => {
      const lines = [];
      for (let i = 0; i < 20; i++) {
        let line = `0x${Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0').toUpperCase()} `;
        for (let j = 0; j < 4; j++) {
          line += Math.floor(Math.random() * 0xFFFF).toString(16).padStart(4, '0').toUpperCase() + ' ';
        }
        lines.push(line);
      }
      setHexDump(lines);
    };
    generateHex();
    const interval = setInterval(generateHex, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white font-terminal overflow-hidden flex flex-col relative selection:bg-fuchsia-500 selection:text-cyan-400 crt-flicker">
      <div className="noise-bg" />
      <div className="scanlines" />

      {/* Header */}
      <header className="w-full p-4 flex justify-between items-start z-10 border-b-4 border-fuchsia-500 bg-black">
        <div className="border-2 border-cyan-400 bg-black px-4 py-2 shadow-[4px_4px_0px_#ff00ff] screen-tear">
          <h1 className="text-2xl md:text-4xl font-pixel tracking-tighter glitch-text" data-text="SYS.SNAKE_OS">
            SYS.SNAKE_OS
          </h1>
        </div>
        <div className="hidden md:block text-right font-pixel text-[10px] text-fuchsia-500 leading-tight">
          <p>MEM_ALLOC: 0x00FF4A</p>
          <p className="chromatic">STATUS: COMPROMISED</p>
          <p>SEC_LEVEL: NULL</p>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 w-full flex z-10 p-4 gap-4">
        
        {/* Left Sidebar - Hex Dump */}
        <aside className="hidden lg:flex flex-col w-64 border-r-2 border-cyan-400 pr-4 overflow-hidden opacity-70">
          <h3 className="font-pixel text-[10px] text-fuchsia-500 mb-2 border-b border-fuchsia-500 pb-1">MEMORY_DUMP</h3>
          <div className="font-terminal text-xs text-cyan-700 leading-none break-all">
            {hexDump.map((line, i) => (
              <div key={i} className={i % 5 === 0 ? "text-fuchsia-700" : ""}>{line}</div>
            ))}
          </div>
        </aside>

        <main className="flex-1 flex flex-col xl:flex-row items-start justify-center gap-8 relative">
          
          {/* Snake Game Container */}
          <div className="flex-1 w-full flex justify-center xl:justify-end screen-tear">
            <div className="border-4 border-cyan-400 p-1 bg-black shadow-[8px_8px_0px_#ff00ff] relative">
              <div className="absolute -top-3 -left-3 bg-fuchsia-500 text-black font-pixel text-[8px] px-1">PID:4092</div>
              <SnakeGame />
            </div>
          </div>

          {/* Right/Bottom: Music Player & Info */}
          <div className="flex-1 w-full flex flex-col items-center xl:items-start space-y-8 max-w-md">
            <div className="w-full border-l-4 border-fuchsia-500 pl-4 bg-black/50">
              <h3 className="text-cyan-400 font-pixel text-[10px] uppercase tracking-widest mb-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-cyan-400 animate-ping" />
                SYS_DIAGNOSTICS
              </h3>
              <div className="bg-black border-2 border-cyan-800 p-2 text-lg text-fuchsia-500 font-terminal space-y-1 uppercase">
                <p className="flex justify-between border-b border-cyan-900 pb-1"><span>UPLINK:</span> <span className="chromatic">ERR_CONNECTION</span></p>
                <p className="flex justify-between border-b border-cyan-900 pb-1"><span>AUDIO_SYS:</span> <span className="text-cyan-400">OVERRIDE</span></p>
                <p className="flex justify-between"><span>MATRIX:</span> <span className="text-white">UNSTABLE</span></p>
              </div>
            </div>

            <div className="w-full screen-tear" style={{ animationDelay: '1.5s' }}>
              <MusicPlayer />
            </div>
          </div>

        </main>
      </div>

      {/* Footer */}
      <footer className="w-full border-t-2 border-cyan-400 bg-black text-fuchsia-500 font-pixel text-[8px] z-10 p-2 flex justify-between uppercase">
        <p>END_OF_LINE // GLITCH_ART_PROTOCOL_V2</p>
        <p className="animate-pulse">AWAITING_INPUT...</p>
      </footer>
    </div>
  );
}
