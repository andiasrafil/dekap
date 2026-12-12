import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Check, Eye, MessageCircleHeart, Shuffle, Volume2, X } from 'lucide-react-native';
import { useAudioPlayer } from 'expo-audio';
import { ANIMAL_SOUNDS } from '../data/catalog';
import { FONTS } from '../theme/tokens';
import { AnimalSoundId, AnimalSoundItem } from '../types/dekap';
import { useDekap } from '../store/DekapContext';

const ANIMAL_SOURCES: Record<AnimalSoundId, number> = {
  cat: require('../../assets/audio/animal-cat.mp3'),
  dog: require('../../assets/audio/animal-dog.mp3'),
  cow: require('../../assets/audio/animal-cow.mp3'),
  duck: require('../../assets/audio/animal-duck.mp3'),
  chicken: require('../../assets/audio/animal-chicken.mp3'),
  goat: require('../../assets/audio/animal-goat.mp3'),
  bird: require('../../assets/audio/animal-bird.mp3'),
  frog: require('../../assets/audio/animal-frog.mp3'),
};

interface Props {
  visible: boolean;
  onClose: () => void;
  onLogSession: () => void;
}

function AnimalSoundContent({ onClose, onLogSession }: Omit<Props, 'visible'>) {
  const { theme, isNight, playTap, playPop } = useDekap();
  const [mode, setMode] = useState<'explore' | 'guess'>('explore');
  const [activeId, setActiveId] = useState<AnimalSoundId | null>('cat');
  const [guessItem, setGuessItem] = useState<AnimalSoundItem | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [logged, setLogged] = useState(false);

  const catPlayer = useAudioPlayer(ANIMAL_SOURCES.cat);
  const dogPlayer = useAudioPlayer(ANIMAL_SOURCES.dog);
  const cowPlayer = useAudioPlayer(ANIMAL_SOURCES.cow);
  const duckPlayer = useAudioPlayer(ANIMAL_SOURCES.duck);
  const chickenPlayer = useAudioPlayer(ANIMAL_SOURCES.chicken);
  const goatPlayer = useAudioPlayer(ANIMAL_SOURCES.goat);
  const birdPlayer = useAudioPlayer(ANIMAL_SOURCES.bird);
  const frogPlayer = useAudioPlayer(ANIMAL_SOURCES.frog);

  const players: Record<AnimalSoundId, typeof catPlayer> = {
    cat: catPlayer,
    dog: dogPlayer,
    cow: cowPlayer,
    duck: duckPlayer,
    chicken: chickenPlayer,
    goat: goatPlayer,
    bird: birdPlayer,
    frog: frogPlayer,
  };

  useEffect(() => {
    Object.values(players).forEach((p) => {
      try {
        p.volume = 0.72;
      } catch {}
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopAll = () => {
    Object.values(players).forEach((p) => {
      try {
        p.pause();
      } catch {}
    });
  };

  const playAnimal = (id: AnimalSoundId) => {
    stopAll();
    const p = players[id];
    try {
      p.seekTo(0);
      p.play();
    } catch {}
  };

  const handleTapAnimal = (item: AnimalSoundItem) => {
    setActiveId(item.id);
    playAnimal(item.id);
  };

  const handlePlayRandom = () => {
    const pool = guessItem
      ? ANIMAL_SOUNDS.filter((a) => a.id !== guessItem.id)
      : ANIMAL_SOUNDS;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setGuessItem(picked);
    setRevealed(false);
    playAnimal(picked.id);
  };

  const activeItem =
    ANIMAL_SOUNDS.find((a) => a.id === activeId) ?? ANIMAL_SOUNDS[0];

  const handleClose = () => {
    stopAll();
    onClose();
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.canvas }]}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.eyebrow, { color: theme.primaryText }]}>
            STIMULASI BAHASA · IDAI & AAP
          </Text>
          <Text style={[styles.title, { color: theme.text }]}>Suara Hewan</Text>
        </View>
        <Pressable
          onPress={handleClose}
          style={[styles.closeBtn, { backgroundColor: theme.soft }]}
        >
          <X size={20} color={theme.text} />
        </Pressable>
      </View>

      {/* Parent-led screen-safe reminder */}
      <View style={[styles.guideStrip, { backgroundColor: theme.primarySoft }]}>
        <Text style={[styles.guideTxt, { color: theme.primaryText }]}>
          Layar menghadap ortu — putar pelan lalu ajak anak menoleh, meniru bunyi, atau menunjuk gambar di buku.
        </Text>
      </View>

      {/* Mode Switcher */}
      <View style={[styles.modeRow, { backgroundColor: theme.soft }]}>
        <Pressable
          onPress={() => {
            playTap();
            setMode('explore');
          }}
          style={[
            styles.modeBtn,
            mode === 'explore' && { backgroundColor: theme.card },
          ]}
        >
          <Text
            style={[
              styles.modeTxt,
              { color: mode === 'explore' ? theme.text : theme.textMuted },
            ]}
          >
            Dengar & Tiru (6–24b)
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            playTap();
            setMode('guess');
          }}
          style={[
            styles.modeBtn,
            mode === 'guess' && { backgroundColor: theme.card },
          ]}
        >
          <Text
            style={[
              styles.modeTxt,
              { color: mode === 'guess' ? theme.text : theme.textMuted },
            ]}
          >
            Tebak Suara (18b–5t)
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {mode === 'explore' ? (
          <>
            <View style={styles.grid}>
              {ANIMAL_SOUNDS.map((item) => {
                const on = activeId === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleTapAnimal(item)}
                    style={[
                      styles.animalCard,
                      {
                        backgroundColor: theme.card,
                        borderColor: on ? theme.primary : theme.border,
                        borderWidth: on ? 2 : 1,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.emojiCircle,
                        { backgroundColor: isNight ? theme.soft : item.tint },
                      ]}
                    >
                      <Text style={styles.emoji}>{item.emoji}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.animalName, { color: theme.text }]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.animalSound, { color: theme.textMuted }]}>
                        “{item.onomatopoeia}”
                      </Text>
                    </View>
                    <Volume2
                      size={16}
                      color={on ? theme.primary : theme.textMuted}
                    />
                  </Pressable>
                );
              })}
            </View>

            {/* Serve & Return Prompt for Selected Animal */}
            <View
              style={[
                styles.promptCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <View style={styles.promptHead}>
                <MessageCircleHeart size={16} color={theme.primary} />
                <Text style={[styles.promptTitle, { color: theme.primaryText }]}>
                  Serve & Return · {activeItem.name}
                </Text>
              </View>
              <Text style={[styles.promptBody, { color: theme.text }]}>
                {activeItem.serveReturnPrompt}
              </Text>
              <Text style={[styles.moveTxt, { color: theme.textMuted }]}>
                Ide gerak: {activeItem.movementIdea}
              </Text>
            </View>
          </>
        ) : (
          <View
            style={[
              styles.guessCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View
              style={[
                styles.mysteryCircle,
                {
                  backgroundColor: revealed && guessItem
                    ? isNight
                      ? theme.soft
                      : guessItem.tint
                    : theme.plumSoft,
                },
              ]}
            >
              <Text style={styles.mysteryEmoji}>
                {revealed && guessItem ? guessItem.emoji : '🎧'}
              </Text>
            </View>

            <Text style={[styles.guessTitle, { color: theme.text }]}>
              {!guessItem
                ? 'Siap Main Tebak Suara?'
                : revealed
                  ? `${guessItem.name}! “${guessItem.onomatopoeia}”`
                  : 'Suara hewan apa ya ini?'}
            </Text>

            <Text style={[styles.guessSub, { color: theme.textMuted }]}>
              {!guessItem
                ? 'Putar 1 suara acak tanpa memperlihatkan layar, lalu biarkan anak menebak.'
                : revealed
                  ? `Yuk tirukan geraknya: ${guessItem.movementIdea}`
                  : 'Tunggu anak menebak atau menirukan bunyinya dulu sebelum membuka jawaban.'}
            </Text>

            <Pressable
              onPress={handlePlayRandom}
              style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            >
              <Shuffle size={16} color={theme.onPrimary} />
              <Text style={[styles.primaryBtnTxt, { color: theme.onPrimary }]}>
                {guessItem ? 'Putar Suara Lainnya' : 'Putar Suara Acak'}
              </Text>
            </Pressable>

            {guessItem && (
              <View style={styles.guessActions}>
                <Pressable
                  onPress={() => playAnimal(guessItem.id)}
                  style={[
                    styles.secondaryBtn,
                    { backgroundColor: theme.soft, borderColor: theme.border },
                  ]}
                >
                  <Volume2 size={15} color={theme.text} />
                  <Text style={[styles.secondaryBtnTxt, { color: theme.text }]}>
                    Ulangi Suara
                  </Text>
                </Pressable>

                {!revealed && (
                  <Pressable
                    onPress={() => {
                      playPop();
                      setRevealed(true);
                    }}
                    style={[
                      styles.secondaryBtn,
                      {
                        backgroundColor: theme.primarySoft,
                        borderColor: theme.primary,
                      },
                    ]}
                  >
                    <Eye size={15} color={theme.primaryText} />
                    <Text
                      style={[
                        styles.secondaryBtnTxt,
                        { color: theme.primaryText },
                      ]}
                    >
                      Lihat Jawaban
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
        )}

        {/* Log session button */}
        <Pressable
          onPress={() => {
            if (!logged) {
              onLogSession();
              setLogged(true);
            }
          }}
          style={[
            styles.logBtn,
            {
              backgroundColor: logged ? theme.primarySoft : theme.card,
              borderColor: logged ? theme.primary : theme.border,
            },
          ]}
        >
          <Check size={15} color={logged ? theme.primaryText : theme.text} />
          <Text
            style={[
              styles.logBtnTxt,
              { color: logged ? theme.primaryText : theme.text },
            ]}
          >
            {logged
              ? 'Sesi Stimulasi Bahasa Tercatat ✓ (+5 mnt)'
              : 'Catat Sesi Main Suara Hewan (+5 mnt)'}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

export function AnimalSoundModal({ visible, onClose, onLogSession }: Props) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      {visible ? (
        <AnimalSoundContent onClose={onClose} onLogSession={onLogSession} />
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 56 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  eyebrow: { fontFamily: FONTS.bodyBold, fontSize: 10.5, letterSpacing: 0.6 },
  title: { fontFamily: FONTS.display, fontSize: 26 },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideStrip: {
    marginHorizontal: 20,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  guideTxt: { fontFamily: FONTS.bodySemi, fontSize: 12, lineHeight: 17 },
  modeRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderRadius: 14,
    padding: 4,
    gap: 4,
    marginBottom: 12,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    alignItems: 'center',
  },
  modeTxt: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  body: { paddingHorizontal: 20, paddingBottom: 40, gap: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  animalCard: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 20,
  },
  emojiCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 22 },
  animalName: { fontFamily: FONTS.heading, fontSize: 14 },
  animalSound: { fontFamily: FONTS.body, fontSize: 11.5 },
  promptCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  promptHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  promptTitle: { fontFamily: FONTS.headingSemi, fontSize: 13 },
  promptBody: { fontFamily: FONTS.bodySemi, fontSize: 13.5, lineHeight: 20 },
  moveTxt: { fontFamily: FONTS.body, fontSize: 12.5, lineHeight: 18 },
  guessCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  mysteryCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  mysteryEmoji: { fontSize: 42 },
  guessTitle: {
    fontFamily: FONTS.display,
    fontSize: 22,
    textAlign: 'center',
  },
  guessSub: {
    fontFamily: FONTS.body,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 4,
  },
  primaryBtnTxt: { fontFamily: FONTS.heading, fontSize: 14 },
  guessActions: { flexDirection: 'row', gap: 10, width: '100%' },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  secondaryBtnTxt: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1,
  },
  logBtnTxt: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
});
