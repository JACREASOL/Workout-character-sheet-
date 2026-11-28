import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CharacterHeader } from '../components/CharacterHeader';
import { RestTimerBar, Toasts } from '../components/Overlays';
import { Title } from '../components/ui';
import { DAYS } from '../data/exercises';
import { Feats } from '../screens/Feats';
import { Food } from '../screens/Food';
import { Library } from '../screens/Library';
import { Mind } from '../screens/Mind';
import { PT } from '../screens/PT';
import { Sports } from '../screens/Sports';
import { Stretch } from '../screens/Stretch';
import { WorkoutDay } from '../screens/WorkoutDay';
import { useProfile, useStore } from '../store/store';
import { useUI } from '../store/ui';
import { FONTS, useTheme } from '../theme';
import type { DayId } from '../types';

type TabId = DayId | 'library' | 'feats' | 'pt' | 'stretch' | 'food' | 'sports' | 'mind';

const TABS: { id: TabId; label: string }[] = [
  ...DAYS.map((d) => ({ id: d.id as TabId, label: d.name })),
  { id: 'library', label: 'Library' },
  { id: 'feats', label: 'Feats' },
  { id: 'pt', label: 'PT' },
  { id: 'stretch', label: 'Stretch' },
  { id: 'food', label: 'Food' },
  { id: 'sports', label: 'Sports' },
  { id: 'mind', label: 'Mind' },
];

function Content({ tab }: { tab: TabId }) {
  switch (tab) {
    case 'library':
      return <Library />;
    case 'feats':
      return <Feats />;
    case 'pt':
      return <PT />;
    case 'stretch':
      return <Stretch />;
    case 'food':
      return <Food />;
    case 'sports':
      return <Sports />;
    case 'mind':
      return <Mind />;
    default:
      return <WorkoutDay dayId={tab} />;
  }
}

export default function Home() {
  const t = useTheme();
  const lastDay = useStore((s) => s.lastDay);
  const setLastDay = useStore((s) => s.setLastDay);
  const askEnabled = useProfile().settings.askClaude.enabled;
  const timerOn = useUI((s) => !!s.timer);
  const [tab, setTab] = useState<TabId>(lastDay);
  const scroll = useRef<ScrollViewInstance>(null);

  const select = (id: TabId) => {
    setTab(id);
    if (DAYS.some((d) => d.id === id)) setLastDay(id as DayId);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <Title size={16} color={t.gold} style={{ flex: 1 }}>
          ⚔ Lift Log
        </Title>
        {askEnabled ? (
          <Pressable accessibilityRole="button" onPress={() => router.push('/ask')} hitSlop={8} style={[styles.iconBtn, { borderColor: t.border }]}>
            <Text style={{ color: t.ink, fontFamily: FONTS.head, fontSize: 13 }}>Ask Claude</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/settings')} hitSlop={8} style={[styles.iconBtn, { borderColor: t.border }]}>
          <Text style={{ color: t.ink, fontSize: 16 }}>⚙</Text>
        </Pressable>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 12, paddingBottom: timerOn ? 160 : 40 }} keyboardShouldPersistTaps="handled">
        <CharacterHeader />
        <View style={styles.tabs}>
          {TABS.map((x) => {
            const active = x.id === tab;
            return (
              <Pressable
                key={x.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => select(x.id)}
                style={[styles.tab, { borderColor: t.border, backgroundColor: active ? t.accent : t.card }]}
              >
                <Text style={{ color: active ? t.accentInk : t.ink, fontFamily: FONTS.head, fontSize: 13 }}>{x.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Content tab={tab} />
      </ScrollView>
      <RestTimerBar />
      <Toasts />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 4 },
  iconBtn: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 4 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  tab: { borderWidth: 1.5, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
});
