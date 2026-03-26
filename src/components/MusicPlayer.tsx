import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';

const TRACKS = [
  {
    id: 1,
    title: 'DATA_CORRUPTION_01',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 2,
    title: 'CYBER_UPLINK_02',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    id: 3,
    title: 'SYSTEM_OVERRIDE_03',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch((e) => console.error("Audio play error:", e));
    }
  }, [currentTrackIndex, isPlaying]);

  const togglePlayPause = () => {
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play().catch((e) => console.error("Audio play error:", e));
    }
    setIsPlaying(!isPlaying);
  };

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleTrackEnd = () => {
    skipForward();
  };

  return (
    <div className="bg-black border-4 border-fuchsia-500 p-1 shadow-[8px_8px_0px_#00ffff] w-full max-w-md mx-auto flex flex-col items-center">
      <div className="border border-fuchsia-900 p-6 w-full flex flex-col items-center space-y-6 bg-[repeating-linear-gradient(-45deg,transparent,transparent_10px,rgba(0,255,255,0.05)_10px,rgba(0,255,255,0.05)_20px)]">
        <div className="text-center w-full border-b-2 border-cyan-400 pb-4">
          <h2 className="text-cyan-400 font-pixel text-[10px] uppercase tracking-widest mb-3">AUDIO_STREAM</h2>
          <div className="text-fuchsia-500 font-terminal text-2xl truncate w-full px-4 uppercase">
            {">"} {currentTrack.title}
          </div>
        </div>

        <audio
          ref={audioRef}
          src={currentTrack.url}
          onEnded={handleTrackEnd}
          preload="auto"
        />

        <div className="flex items-center justify-center space-x-8">
          <button
            onClick={skipBackward}
            className="text-cyan-700 hover:text-cyan-400 transition-colors focus:outline-none"
          >
            <SkipBack size={28} className="drop-shadow-[2px_0_0_#ff00ff]" />
          </button>
          
          <motion.button
            onClick={togglePlayPause}
            whileHover={{ scale: 1.1, backgroundColor: '#ff00ff', color: '#000000' }}
            whileTap={{ scale: 0.9 }}
            className="bg-black border-2 border-fuchsia-500 text-fuchsia-500 rounded-none p-4 focus:outline-none transition-colors shadow-[4px_4px_0px_#00ffff]"
          >
            {isPlaying ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </motion.button>

          <button
            onClick={skipForward}
            className="text-cyan-700 hover:text-cyan-400 transition-colors focus:outline-none"
          >
            <SkipForward size={28} className="drop-shadow-[2px_0_0_#ff00ff]" />
          </button>
        </div>

        <div className="flex items-center w-full space-x-4 px-2 pt-4 border-t border-fuchsia-900">
          <button onClick={() => setIsMuted(!isMuted)} className="text-fuchsia-500 hover:text-cyan-400 focus:outline-none">
            {isMuted || volume === 0 ? <VolumeX size={24} /> : <Volume2 size={24} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="w-full h-2 bg-black border border-cyan-400 appearance-none cursor-pointer accent-fuchsia-500"
            style={{
              boxShadow: 'inset 0 0 5px rgba(0,255,255,0.5)'
            }}
          />
        </div>
      </div>
    </div>
  );
}
