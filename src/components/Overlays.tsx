import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUI } from '../store/ui';
import { useTheme } from '../theme';
import { Button, ProgressBar, Row, Title, Txt } from './ui';

export function Toasts() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const toasts = useUI((s) => s.toasts);
  const dismiss = useUI((s) => s.dismiss);
  if (!toasts.length) return null;
  return (
    <View pointerEvents="box-none" style={[styles.toastWrap, { top: insets.top + 8 }]}>
      {toasts.map((toast) => (
        <Pressable
          key={toast.id}
          onPress={() => dismiss(toast.id)}
          style={[styles.toast, { backgroundColor: toast.highlight ? t.accent : t.card, borderColor: t.gold }]}
        >
          {toast.lines.map((l, i) => (
            <Txt key={i} bold={i === 0} size={i === 0 ? 17 : 15} style={{ color: toast.highlight ? t.accentInk : t.ink, textAlign: 'center' }}>
              {l}
            </Txt>
          ))}
        </Pressable>
      ))}
    </View>
  );
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function RestTimerBar() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const timer = useUI((s) => s.timer);
  const { adjustRest, skipRest, restDone } = useUI.getState();
  const [, tick] = useState(0);

  useEffect(() => {
    if (!timer) return;
    const h = setInterval(() => {
      const late = Date.now() - timer.endAt;
      // Coming back long after the rest ended (e.g. the browser was asleep): just clear it.
      if (late > 5000) skipRest();
      else if (late >= 0) restDone();
      else tick((n) => n + 1);
    }, 250);
    return () => clearInterval(h);
  }, [timer, restDone, skipRest]);

  if (!timer) return null;
  const left = Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000));
  return (
    <View style={[styles.timer, { backgroundColor: t.card, borderColor: t.gold, paddingBottom: 10 + insets.bottom }]}>
      <Row style={{ justifyContent: 'space-between' }}>
        <View>
          <Txt muted size={13}>
            Rest
          </Txt>
          <Title size={30} color={t.gold}>
            {fmt(left)}
          </Title>
        </View>
        <Row gap={6}>
          <Button kind="ghost" label="−15" onPress={() => adjustRest(-15)} accessibilityLabel="Rest minus 15 seconds" />
          <Button kind="ghost" label="+15" onPress={() => adjustRest(15)} accessibilityLabel="Rest plus 15 seconds" />
          <Button label="Skip" onPress={skipRest} />
        </Row>
      </Row>
      <ProgressBar value={timer.total - left} max={timer.total} />
    </View>
  );
}

const styles = StyleSheet.create({
  toastWrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center', gap: 6, zIndex: 50 },
  toast: { borderWidth: 2, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 16, minWidth: '70%', elevation: 6 },
  timer: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: 2, paddingHorizontal: 16, paddingTop: 8, gap: 6, elevation: 8 },
});
