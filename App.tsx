import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { NunitoSans_400Regular, NunitoSans_600SemiBold, NunitoSans_700Bold } from '@expo-google-fonts/nunito-sans';
import { BookImage, Moon, Plus, Sparkles, Sprout, Sun } from 'lucide-react-native';

import { DekapProvider, useDekap } from './src/store/DekapContext';
import { TodayScreen } from './src/screens/TodayScreen';
import { PlayScreen } from './src/screens/PlayScreen';
import { GrowScreen } from './src/screens/GrowScreen';
import { JournalScreen } from './src/screens/JournalScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { AddChildModal } from './src/components/AddChildModal';
import { SplashOverlay } from './src/components/SplashOverlay';
import { FONTS } from './src/theme/tokens';
import { ChildProfile, TabId } from './src/types/dekap';
import { getChildAgeInfo } from './src/utils/age';

const TABS: { id: TabId; label: string; longLabel: string }[] = [
  { id: 'today', label: 'Hari Ini', longLabel: 'Hari Ini' },
  { id: 'play', label: 'Main', longLabel: 'Main & Tidur' },
  { id: 'grow', label: 'Tumbuh', longLabel: 'Tumbuh & MPASI' },
  { id: 'journal', label: 'Jurnal', longLabel: 'Buku Kenangan' },
];

function TabIcon({ id, color }: { id: TabId; color: string }) {
  if (id === 'today') return <Sun size={20} color={color} />;
  if (id === 'play') return <Sparkles size={20} color={color} />;
  if (id === 'grow') return <Sprout size={20} color={color} />;
  return <BookImage size={20} color={color} />;
}

function DekapShell() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const [addChildOpen, setAddChildOpen] = useState(false);
  const [editingChild, setEditingChild] = useState<ChildProfile | null>(null);

  const {
    children,
    activeChild,
    setActiveChildId,
    activeTab,
    setActiveTab,
    setRhythm,
    isNight,
    theme,
  } = useDekap();

  const openAddChild = () => {
    setEditingChild(null);
    setAddChildOpen(true);
  };

  const openEditChild = (child: ChildProfile) => {
    setEditingChild(child);
    setAddChildOpen(true);
  };

  const renderScreen = () => {
    if (activeTab === 'today') {
      return <TodayScreen onOpenAddChild={openAddChild} onEditChild={openEditChild} />;
    }
    if (activeTab === 'play') return <PlayScreen />;
    if (activeTab === 'grow') return <GrowScreen />;
    return <JournalScreen />;
  };

  return (
    <SafeAreaView
      edges={activeTab === 'today' && !isTablet ? ['bottom'] : ['top', 'bottom']}
      style={[styles.safe, { backgroundColor: theme.canvas }]}
    >
      <StatusBar style={isNight ? 'light' : 'dark'} />

      {isTablet ? (
        <View style={styles.tabletRoot}>
          {/* Left Navigation Sidebar for iPad */}
          <View
            style={[
              styles.sidebar,
              {
                backgroundColor: isNight ? '#111524' : '#FFFDF8',
                borderRightColor: theme.border,
              },
            ]}
          >
            <Text style={[styles.brand, { color: theme.text }]}>Dekap</Text>

            <View style={styles.navList}>
              {TABS.map((t) => {
                const on = activeTab === t.id;
                const fg = on ? theme.primaryText : theme.tabInactive;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => setActiveTab(t.id)}
                    style={[
                      styles.sideNavBtn,
                      { backgroundColor: on ? theme.primarySoft : 'transparent' },
                    ]}
                  >
                    <TabIcon id={t.id} color={fg} />
                    <Text style={[styles.sideNavTxt, { color: fg }]}>{t.longLabel}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.sideKids}>
              <View style={styles.sideKidsHead}>
                <Text style={[styles.sideKidsTitle, { color: theme.tabInactive }]}>ANAK</Text>
                <Pressable onPress={openAddChild} hitSlop={8}>
                  <Plus size={16} color={theme.primary} />
                </Pressable>
              </View>
              {children.map((c) => {
                const info = getChildAgeInfo(c);
                const on = c.id === activeChild.id;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => setActiveChildId(c.id)}
                    onLongPress={() => openEditChild(c)}
                    style={[
                      styles.sideKidPill,
                      {
                        backgroundColor: on ? theme.primary : 'transparent',
                        borderColor: on ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.sideKidTxt,
                        { color: on ? theme.onPrimary : theme.textMuted },
                      ]}
                    >
                      {c.name} · {info.shortLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={{ flex: 1 }} />
            <Pressable
              onPress={() => setRhythm(isNight ? 'focus' : 'sleep')}
              style={[
                styles.sideModeBtn,
                { backgroundColor: theme.soft, borderColor: theme.border },
              ]}
            >
              {isNight ? <Sun size={16} color={theme.primary} /> : <Moon size={16} color={theme.text} />}
              <Text style={[styles.sideModeTxt, { color: theme.text }]}>
                {isNight ? 'Kembali Mode Siang' : 'Mode Tidur'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.mainArea}>{renderScreen()}</View>
        </View>
      ) : (
        <View style={styles.phoneRoot}>
          <View style={styles.mainArea}>{renderScreen()}</View>

          {/* Native-feel Bottom Tab Bar for iPhone / Android */}
          <View
            style={[
              styles.tabBar,
              { backgroundColor: theme.surface, borderTopColor: theme.border },
            ]}
          >
            {TABS.map((t) => {
              const on = activeTab === t.id;
              const fg = on ? theme.primary : theme.tabInactive;
              return (
                <Pressable key={t.id} onPress={() => setActiveTab(t.id)} style={styles.tabBtn}>
                  <TabIcon id={t.id} color={fg} />
                  <Text style={[styles.tabLabel, { color: fg }]}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <AddChildModal
        visible={addChildOpen}
        editingChild={editingChild}
        onClose={() => {
          setAddChildOpen(false);
          setEditingChild(null);
        }}
      />
    </SafeAreaView>
  );
}

function DekapRoot({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { loaded, onboardingCompleted } = useDekap();

  return (
    <View style={{ flex: 1 }}>
      {onboardingCompleted ? <DekapShell /> : <OnboardingScreen />}
      <SplashOverlay ready={fontsLoaded && loaded} />
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay_700Bold,
    Poppins_600SemiBold,
    Poppins_700Bold,
    NunitoSans_400Regular,
    NunitoSans_600SemiBold,
    NunitoSans_700Bold,
  });

  if (!fontsLoaded) {
    return <View style={styles.loading} />;
  }

  return (
    <SafeAreaProvider>
      <DekapProvider>
        <DekapRoot fontsLoaded={fontsLoaded} />
      </DekapProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  loading: { flex: 1, backgroundColor: '#FAF5EC', alignItems: 'center', justifyContent: 'center' },
  phoneRoot: { flex: 1 },
  tabletRoot: { flex: 1, flexDirection: 'row' },
  mainArea: { flex: 1 },
  sidebar: {
    width: 236,
    borderRightWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 24,
    gap: 24,
  },
  brand: { fontFamily: FONTS.heading, fontSize: 24, paddingHorizontal: 8 },
  navList: { gap: 6 },
  sideNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 16,
  },
  sideNavTxt: { fontFamily: FONTS.bodyBold, fontSize: 14 },
  sideKids: { gap: 8, marginTop: 8 },
  sideKidsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  sideKidsTitle: { fontFamily: FONTS.bodyBold, fontSize: 11, letterSpacing: 0.8 },
  sideKidPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  sideKidTxt: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  sideModeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  sideModeTxt: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 10,
    paddingBottom: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 48,
  },
  tabLabel: { fontFamily: FONTS.bodyBold, fontSize: 11 },
});
