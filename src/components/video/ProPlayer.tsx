import React, { useState, useRef, useEffect } from 'react';
import { Video, VideoResolution } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  Tv,
  Subtitles,
  PictureInPicture,
  RotateCcw,
  Check
} from 'lucide-react';

interface ProPlayerProps {
  video: Video;
  isTheaterMode?: boolean;
  onToggleTheater?: () => void;
}

export const ProPlayer: React.FC<ProPlayerProps> = ({
  video,
  isTheaterMode = false,
  onToggleTheater
}) => {
  const { updateWatchProgress, recordRetention, watchHistory, settings } = useApp();

  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video.duration || 1);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [selectedQuality, setSelectedQuality] = useState<VideoResolution>(settings.defaultQuality || '1080p');
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [hasSubtitles, setHasSubtitles] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  // Checkpoint flags to avoid duplicate retention triggers
  const checkpointsRecorded = useRef<{
    start: boolean;
    p25: boolean;
    p50: boolean;
    p75: boolean;
    completed: boolean;
  }>({
    start: false,
    p25: false,
    p50: false,
    p75: false,
    completed: false
  });

  // Resume from previous watch history if present
  useEffect(() => {
    const prevProgress = watchHistory.find(p => p.videoId === video.id);
    if (prevProgress && videoRef.current && prevProgress.currentTime < (prevProgress.duration - 10)) {
      videoRef.current.currentTime = prevProgress.currentTime;
      setCurrentTime(prevProgress.currentTime);
    }
  }, [video.id]);

  // Controls auto-hide timer
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
        setShowSettingsMenu(false);
      }, 3500);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {});
      if (!checkpointsRecorded.current.start) {
        checkpointsRecorded.current.start = true;
        recordRetention(video.id, 'start');
      }
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const curr = videoRef.current.currentTime;
    const dur = videoRef.current.duration || video.duration;
    setCurrentTime(curr);
    setDuration(dur);

    // Save watch progress to state
    updateWatchProgress(video.id, curr, dur);

    // Calculate retention checkpoints
    const pct = (curr / dur) * 100;
    if (pct >= 25 && !checkpointsRecorded.current.p25) {
      checkpointsRecorded.current.p25 = true;
      recordRetention(video.id, 'p25');
    }
    if (pct >= 50 && !checkpointsRecorded.current.p50) {
      checkpointsRecorded.current.p50 = true;
      recordRetention(video.id, 'p50');
    }
    if (pct >= 75 && !checkpointsRecorded.current.p75) {
      checkpointsRecorded.current.p75 = true;
      recordRetention(video.id, 'p75');
    }
    if (pct >= 98 && !checkpointsRecorded.current.completed) {
      checkpointsRecorded.current.completed = true;
      recordRetention(video.id, 'completed');
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      setIsMuted(newVol === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    if (isMuted) {
      videoRef.current.muted = false;
      videoRef.current.volume = volume > 0 ? volume : 0.5;
      setIsMuted(false);
    } else {
      videoRef.current.muted = true;
      setIsMuted(true);
    }
  };

  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const togglePiP = async () => {
    if (!videoRef.current) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (e) {
      console.log('PiP not supported or cancelled', e);
    }
  };

  const changeSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const changeQuality = (res: VideoResolution) => {
    setSelectedQuality(res);
    // Find matching variant or fallback
    const matched = video.variants?.find(v => v.resolution === res);
    const targetUrl = matched ? matched.url : video.videoUrl;
    if (videoRef.current) {
      const savedTime = videoRef.current.currentTime;
      videoRef.current.src = targetUrl;
      videoRef.current.currentTime = savedTime;
      if (isPlaying) videoRef.current.play().catch(() => {});
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div
      ref={playerContainerRef}
      onMouseMove={handleMouseMove}
      className={`relative bg-black group select-none overflow-hidden transition-all duration-300 ${
        isTheaterMode
          ? 'w-full aspect-[21/9] max-h-[80vh]'
          : 'w-full aspect-video rounded-2xl shadow-2xl'
      }`}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={video.videoUrl}
        poster={video.thumbnail}
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
        onClick={togglePlay}
        className="w-full h-full object-contain cursor-pointer"
      />

      {/* Buffering Spinner */}
      {isBuffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Big Center Play Button when paused */}
      {!isPlaying && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors z-20 cursor-pointer"
        >
          <div
            style={{ backgroundColor: settings.primaryColor }}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-white shadow-2xl hover:scale-110 active:scale-95 transition-transform"
          >
            <Play className="w-8 h-8 sm:w-10 sm:h-10 ml-1 fill-current" />
          </div>
        </button>
      )}

      {/* Subtitles Overlay Simulation if enabled */}
      {hasSubtitles && isPlaying && (
        <div className="absolute bottom-16 left-0 right-0 text-center pointer-events-none z-20">
          <span className="bg-black/80 text-white font-medium text-sm sm:text-base px-3 py-1 rounded backdrop-blur-xs">
            [Música ambiente em alta definição]
          </span>
        </div>
      )}

      {/* Control Bar Overlay */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-3 sm:p-4 z-30 transition-opacity duration-200 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Scrubber Seek Bar */}
        <div className="relative mb-3 flex items-center group/seek">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 hover:h-2.5 bg-neutral-700/80 rounded-lg appearance-none cursor-pointer accent-rose-500 transition-all"
            style={{
              background: `linear-gradient(to right, ${settings.primaryColor} ${(currentTime / duration) * 100}%, rgba(80,80,80,0.8) ${(currentTime / duration) * 100}%)`
            }}
          />
        </div>

        {/* Bottom Controls Row */}
        <div className="flex items-center justify-between gap-2 text-white">
          
          {/* Left: Play/Pause, Volume, Time */}
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white transition-colors cursor-pointer"
              title={isPlaying ? 'Pausar' : 'Reproduzir'}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            </button>

            {/* Volume controls */}
            <div className="flex items-center gap-1.5 group/vol">
              <button
                onClick={toggleMute}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white transition-colors"
                title={isMuted ? 'Desmutar' : 'Mutar'}
              >
                {isMuted || volume === 0 ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-14 sm:w-20 h-1 bg-neutral-600 rounded-lg appearance-none cursor-pointer accent-white"
              />
            </div>

            {/* Time Stamp */}
            <div className="text-xs text-neutral-300 font-mono tracking-tight">
              <span>{formatTime(currentTime)}</span>
              <span className="text-neutral-500 mx-1">/</span>
              <span className="text-neutral-400">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right: Quality, Subtitles, Speed, Theater, PiP, Fullscreen */}
          <div className="flex items-center gap-1 sm:gap-2 relative">
            
            {/* Resolution Selector Badge */}
            <button
              onClick={() => setShowSettingsMenu(!showSettingsMenu)}
              className="px-2 py-1 rounded bg-neutral-800/80 hover:bg-neutral-700 text-[11px] font-bold text-neutral-200 border border-neutral-700 flex items-center gap-1 transition-colors cursor-pointer"
              title="Resolução do Streaming"
            >
              <span>{selectedQuality}</span>
              <Settings className="w-3 h-3 text-neutral-400" />
            </button>

            {/* Settings Flyout Menu */}
            {showSettingsMenu && (
              <div className="absolute bottom-full right-0 mb-3 w-56 bg-[#1A1A1A] border border-neutral-700 rounded-2xl shadow-2xl p-3 z-50 text-xs text-neutral-200">
                <div className="font-semibold text-white uppercase text-[10px] tracking-wider mb-2 border-b border-neutral-800 pb-1.5">
                  Resolução de Vídeo (HLS/Adaptive)
                </div>
                <div className="grid grid-cols-2 gap-1 mb-3">
                  {(['4K', '1440p', '1080p', '720p', '480p', 'Auto'] as VideoResolution[]).map(res => (
                    <button
                      key={res}
                      onClick={() => {
                        changeQuality(res);
                        setShowSettingsMenu(false);
                      }}
                      className={`px-2 py-1.5 rounded-lg text-left text-xs font-medium flex items-center justify-between ${
                        selectedQuality === res ? 'bg-rose-500/20 text-rose-400 font-bold' : 'hover:bg-neutral-800 text-neutral-300'
                      }`}
                    >
                      <span>{res}</span>
                      {selectedQuality === res && <Check className="w-3 h-3" />}
                    </button>
                  ))}
                </div>

                <div className="font-semibold text-white uppercase text-[10px] tracking-wider mb-2 border-b border-neutral-800 pb-1.5">
                  Velocidade de Reprodução
                </div>
                <div className="flex items-center justify-between gap-1">
                  {[0.75, 1, 1.25, 1.5, 2].map(speed => (
                    <button
                      key={speed}
                      onClick={() => {
                        changeSpeed(speed);
                        setShowSettingsMenu(false);
                      }}
                      className={`px-1.5 py-1 rounded text-[11px] ${
                        playbackSpeed === speed ? 'bg-rose-500 text-white font-bold' : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Subtitles CC Toggle */}
            <button
              onClick={() => setHasSubtitles(!hasSubtitles)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                hasSubtitles ? 'bg-white/20 text-rose-400' : 'hover:bg-white/10 text-neutral-400 hover:text-white'
              }`}
              title="Legendas (CC)"
            >
              <Subtitles className="w-4 h-4" />
            </button>

            {/* PiP */}
            <button
              onClick={togglePiP}
              className="hidden sm:inline-flex p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              title="Picture-in-Picture"
            >
              <PictureInPicture className="w-4 h-4" />
            </button>

            {/* Theater Mode Toggle */}
            {onToggleTheater && (
              <button
                onClick={onToggleTheater}
                className="hidden md:inline-flex p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                title={isTheaterMode ? 'Modo Normal' : 'Modo Cinema'}
              >
                <Tv className="w-4 h-4" />
              </button>
            )}

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
              title={isFullscreen ? 'Sair de tela cheia' : 'Tela cheia'}
            >
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
