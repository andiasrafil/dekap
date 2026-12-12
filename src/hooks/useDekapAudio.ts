import { useEffect, useRef } from 'react';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { SoundscapeId } from '../types/dekap';

const BASE_SLEEP_VOLUME = 0.65;
const FADE_OUT_SEC = 20;

const SLEEP_SOURCES: Record<SoundscapeId, number> = {
  rain: require('../../assets/audio/sleep-rain.mp3'),
  waves: require('../../assets/audio/sleep-waves.mp3'),
  lullaby: require('../../assets/audio/sleep-lullaby.mp3'),
  womb: require('../../assets/audio/sleep-womb.mp3'),
  brown: require('../../assets/audio/sleep-brown.mp3'),
  night: require('../../assets/audio/sleep-night.mp3'),
};

export const SOUNDSCAPE_META: Record<
  SoundscapeId,
  { label: string; shortHint: string; lockTitle: string }
> = {
  rain: { label: 'Hujan', shortHint: 'Rintik tenang', lockTitle: 'Suara Hujan Pelan' },
  waves: { label: 'Ombak', shortHint: 'Pantai lambat', lockTitle: 'Ombak Laut Tenang' },
  lullaby: { label: 'Lullaby', shortHint: 'Melodi lembut', lockTitle: 'Lullaby Pengantar Tidur' },
  womb: { label: 'Rahim', shortHint: '0–4b · Shushing', lockTitle: 'Suara Rahim & Shushing' },
  brown: { label: 'Dengung', shortHint: 'Brown noise hangat', lockTitle: 'Dengung Lembut (Brown Noise)' },
  night: { label: 'Malam', shortHint: 'Angin & jangkrik', lockTitle: 'Malam Tenang di Kebun' },
};

const SFX_WOOD = require('../../assets/audio/sfx-wood-tap.mp3');
const SFX_CHIME = require('../../assets/audio/sfx-chime.mp3');
const SFX_POP = require('../../assets/audio/sfx-soft-pop.mp3');

export function useDekapAudio(
  soundscape: SoundscapeId,
  soundPlaying: boolean,
  sleepTimerMin: number,
  onTimerDone: () => void
) {
  const playerOpts = { keepAudioSessionActive: true };
  const rainPlayer = useAudioPlayer(SLEEP_SOURCES.rain, playerOpts);
  const wavesPlayer = useAudioPlayer(SLEEP_SOURCES.waves, playerOpts);
  const lullabyPlayer = useAudioPlayer(SLEEP_SOURCES.lullaby, playerOpts);
  const wombPlayer = useAudioPlayer(SLEEP_SOURCES.womb, playerOpts);
  const brownPlayer = useAudioPlayer(SLEEP_SOURCES.brown, playerOpts);
  const nightPlayer = useAudioPlayer(SLEEP_SOURCES.night, playerOpts);

  const woodPlayer = useAudioPlayer(SFX_WOOD);
  const chimePlayer = useAudioPlayer(SFX_CHIME);
  const popPlayer = useAudioPlayer(SFX_POP);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
      allowsRecording: false,
      shouldRouteThroughEarpiece: false,
    }).catch(() => {});
  }, []);

  useEffect(() => {
    [rainPlayer, wavesPlayer, lullabyPlayer, wombPlayer, brownPlayer, nightPlayer].forEach((p) => {
      p.loop = true;
      p.volume = BASE_SLEEP_VOLUME;
    });
    woodPlayer.volume = 0.45;
    chimePlayer.volume = 0.5;
    popPlayer.volume = 0.45;
  }, [
    rainPlayer,
    wavesPlayer,
    lullabyPlayer,
    wombPlayer,
    brownPlayer,
    nightPlayer,
    woodPlayer,
    chimePlayer,
    popPlayer,
  ]);

  useEffect(() => {
    const players: Record<SoundscapeId, typeof rainPlayer> = {
      rain: rainPlayer,
      waves: wavesPlayer,
      lullaby: lullabyPlayer,
      womb: wombPlayer,
      brown: brownPlayer,
      night: nightPlayer,
    };

    const clearTimers = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (fadeRef.current) {
        clearInterval(fadeRef.current);
        fadeRef.current = null;
      }
    };

    clearTimers();

    (Object.keys(players) as SoundscapeId[]).forEach((key) => {
      const p = players[key];
      try {
        if (soundPlaying && key === soundscape) {
          p.volume = BASE_SLEEP_VOLUME;
          p.setActiveForLockScreen(true, {
            title: SOUNDSCAPE_META[key].lockTitle,
            artist: 'Dekap · Mode Tidur',
          });
          p.play();
        } else {
          p.pause();
          p.clearLockScreenControls();
        }
      } catch {
        // ignore if player not ready yet
      }
    });

    if (soundPlaying) {
      const totalMs = Math.max(1, sleepTimerMin) * 60 * 1000;
      const fadeMs = Math.min(FADE_OUT_SEC * 1000, Math.floor(totalMs / 2));
      const delayBeforeFadeMs = Math.max(0, totalMs - fadeMs);
      const activePlayer = players[soundscape];

      timerRef.current = setTimeout(() => {
        const steps = Math.max(1, Math.round(fadeMs / 1000));
        let step = 0;
        fadeRef.current = setInterval(() => {
          step += 1;
          const nextVol = Math.max(0, BASE_SLEEP_VOLUME * (1 - step / steps));
          try {
            activePlayer.volume = nextVol;
          } catch {}

          if (step >= steps) {
            clearTimers();
            try {
              activePlayer.pause();
              activePlayer.volume = BASE_SLEEP_VOLUME;
              activePlayer.clearLockScreenControls();
            } catch {}
            onTimerDone();
          }
        }, 1000);
      }, delayBeforeFadeMs);
    }

    return clearTimers;
  }, [
    soundPlaying,
    soundscape,
    sleepTimerMin,
    rainPlayer,
    wavesPlayer,
    lullabyPlayer,
    wombPlayer,
    brownPlayer,
    nightPlayer,
    onTimerDone,
  ]);

  const playSfx = (player: typeof woodPlayer) => {
    try {
      player.seekTo(0);
      player.play();
    } catch {
      // safe no-op
    }
  };

  return {
    playTap: () => playSfx(woodPlayer),
    playChime: () => playSfx(chimePlayer),
    playPop: () => playSfx(popPlayer),
  };
}
