import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import styles from './VideoPlayer.module.css';

export default function VideoPlayer({ source, type, subtitles = [], poster, onProgress, onEnded }) {
  const videoRef = useRef(null);
  const [playbackRate, setPlaybackRate] = useState(1);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !source) return;
    let hls;
    if (type === 'hls' && Hls.isSupported()) {
      hls = new Hls({ enableWorker: false });
      hls.loadSource(source);
      hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
    } else {
      video.src = source;
    }
    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [source, type]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    function handleTimeUpdate() {
      if (onProgress) {
        onProgress({
          currentTime: video.currentTime,
          duration: video.duration || 0
        });
      }
    }
    function handleEnded() {
      if (onEnded) {
        onEnded();
      }
    }
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);
    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [onProgress, onEnded]);

  function changeRate(rate) {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = rate;
    setPlaybackRate(rate);
  }

  return (
    <div className={styles.wrapper}>
      <video ref={videoRef} className={styles.video} poster={poster} controls playsInline>
        {subtitles.map((track) => (
          <track key={track.url} src={track.url} kind="subtitles" srcLang={track.lang} label={track.label} />
        ))}
      </video>
      <div className={styles.controls}>
        <label>
          Vitesse
          <select value={playbackRate} onChange={(event) => changeRate(Number(event.target.value))}>
            {[0.5, 1, 1.25, 1.5, 2].map((rate) => (
              <option key={rate} value={rate}>
                {rate}×
              </option>
            ))}
          </select>
        </label>
      </div>
      {subtitles.length > 0 && (
        <div className={styles.subtitleList}>
          <strong>Sous-titres</strong>
          <ul>
            {subtitles.map((track) => (
              <li key={track.url}>{track.label}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
