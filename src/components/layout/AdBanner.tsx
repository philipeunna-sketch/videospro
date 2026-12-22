import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ExternalLink } from 'lucide-react';

interface AdBannerProps {
  position: 'header' | 'home' | 'between_videos' | 'sidebar' | 'player_bottom' | 'footer';
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({ position, className = '' }) => {
  const { ads, recordAdImpression, recordAdClick, settings } = useApp();

  const matchingAd = ads.find(a => a.position === position && a.status === 'active');

  useEffect(() => {
    if (matchingAd) {
      recordAdImpression(matchingAd.id);
    }
  }, [matchingAd?.id]);

  if (!matchingAd) return null;

  const handleClick = () => {
    recordAdClick(matchingAd.id);
  };

  return (
    <div className={`relative overflow-hidden rounded-xl border border-neutral-800 bg-[#161616] p-3 text-neutral-300 transition-all hover:border-neutral-700 ${className}`}>
      <div className="absolute top-1.5 right-2 text-[9px] uppercase tracking-wider text-neutral-400 font-semibold px-1 rounded bg-black/40">
        Publicidade
      </div>

      {matchingAd.type === 'banner' && matchingAd.imageUrl ? (
        <a
          href={matchingAd.targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClick}
          className="group block"
        >
          <div className="relative h-24 sm:h-32 w-full overflow-hidden rounded-lg">
            <img
              src={matchingAd.imageUrl}
              alt={matchingAd.name}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
              <div>
                <p className="text-xs font-bold text-white group-hover:text-rose-400 transition-colors flex items-center gap-1">
                  {matchingAd.name} <ExternalLink className="w-3 h-3" />
                </p>
                {matchingAd.text && (
                  <p className="text-[11px] text-neutral-300 line-clamp-1">{matchingAd.text}</p>
                )}
              </div>
            </div>
          </div>
        </a>
      ) : (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-1">
          <div>
            <h4 className="text-xs font-bold text-white">{matchingAd.name}</h4>
            <p className="text-[11px] text-neutral-400">{matchingAd.text}</p>
          </div>
          <a
            href={matchingAd.targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClick}
            style={{ backgroundColor: settings.primaryColor }}
            className="flex-shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white hover:brightness-110 active:scale-95 transition-all"
          >
            Saiba Mais
          </a>
        </div>
      )}
    </div>
  );
};
