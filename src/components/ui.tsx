import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';
import { FONTS, useTheme } from '../theme';

export function Txt({ style, muted, bold, italic, size = 16, ...rest }: TextProps & { muted?: boolean; bold?: boolean; italic?: boolean; size?: number }) {
  const t = useTheme();
  return (
    <Text
      {...rest}
      style={[
        { color: muted ? t.muted : t.ink, fontFamily: bold ? FONTS.bodyBold : italic ? FONTS.italic : FONTS.body, fontSize: size },
        style,
      ]}
    />
  );
}

export function Title({ style, size = 18, color, ...rest }: TextProps & { size?: number; color?: string }) {
  const t = useTheme();
  return <Text {...rest} style={[{ color: color ?? t.ink, fontFamily: FONTS.head, fontSize: size, letterSpacing: 0.5 }, style]} />;
}

export function Card({ children, style, title, right }: { children: React.ReactNode; style?: ViewStyle; title?: string; right?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, style]}>
      <View style={[styles.cardInner, { borderColor: t.border + '66' }]}>
        {title ? (
          <View style={styles.cardHead}>
            <Title size={16} style={{ flex: 1 }}>
              {title}
            </Title>
            {right}
          </View>
        ) : null}
        {children}
      </View>
    </View>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  big,
  disabled,
  style,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost' | 'danger';
  big?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.accent : 'transparent';
  const fg = kind === 'primary' ? t.accentInk : kind === 'danger' ? t.danger : t.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        big && styles.btnBig,
        { backgroundColor: bg, borderColor: kind === 'danger' ? t.danger : t.border, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      <Text style={{ color: fg, fontFamily: FONTS.head, fontSize: big ? 18 : 14, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  active,
  onPress,
  onRemove,
  tone = 'normal',
  small,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  tone?: 'normal' | 'warn' | 'gold';
  small?: boolean;
}) {
  const t = useTheme();
  const bg = tone === 'warn' ? t.warnBg : active ? t.accent : t.cardAlt;
  const fg = tone === 'warn' ? t.warnInk : active ? t.accentInk : tone === 'gold' ? t.gold : t.ink;
  const body = (
    <View style={[styles.chip, small && styles.chipSmall, { backgroundColor: bg, borderColor: tone === 'gold' ? t.gold : t.border }]}>
      <Text style={{ color: fg, fontFamily: FONTS.bodyBold, fontSize: small ? 13 : 15 }}>{label}</Text>
      {onRemove ? (
        <Pressable accessibilityLabel={`Remove ${label}`} hitSlop={10} onPress={onRemove} style={{ marginLeft: 6 }}>
          <Text style={{ color: fg, fontFamily: FONTS.bodyBold, fontSize: 15 }}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {body}
    </Pressable>
  ) : (
    body
  );
}

export function Row({ children, style, wrap, gap = 8 }: { children: React.ReactNode; style?: ViewStyle; wrap?: boolean; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap, flexWrap: wrap ? 'wrap' : 'nowrap' }, style]}>{children}</View>;
}

export function ProgressBar({ value, max, color, height = 8 }: { value: number; max: number; color?: string; height?: number }) {
  const t = useTheme();
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: t.track, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: t.border }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: color ?? t.gold }} />
    </View>
  );
}

export function Field(props: TextInputProps & { label?: string; width?: number | `${number}%` }) {
  const t = useTheme();
  const { label, width, style, ...rest } = props;
  return (
    <View style={{ width: width ?? '100%', gap: 2 }}>
      {label ? (
        <Txt muted size={13}>
          {label}
        </Txt>
      ) : null}
      <TextInput
        placeholderTextColor={t.muted}
        {...rest}
        style={[
          { borderWidth: 1, borderColor: t.border, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 8, color: t.ink, backgroundColor: t.cardAlt, fontFamily: FONTS.body, fontSize: 16 },
          style,
        ]}
      />
    </View>
  );
}

/** Big +/- stepper for one-hand use. */
export function Stepper({ label, value, display, step, onChange, min = 0 }: { label: string; value: number; display?: string; step: number; onChange: (v: number) => void; min?: number }) {
  const t = useTheme();
  const btn = (txt: string, delta: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${delta > 0 ? 'plus' : 'minus'} ${Math.abs(delta)}`}
      onPress={() => onChange(Math.max(min, value + delta))}
      style={({ pressed }) => [styles.stepBtn, { borderColor: t.border, backgroundColor: pressed ? t.track : t.cardAlt }]}
    >
      <Text style={{ color: t.ink, fontFamily: FONTS.head, fontSize: 24 }}>{txt}</Text>
    </Pressable>
  );
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Txt muted size={13}>
        {label}
      </Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {btn('−', -step)}
        <Text style={{ color: t.ink, fontFamily: FONTS.head, fontSize: 22, minWidth: 48, textAlign: 'center' }}>{display ?? value}</Text>
        {btn('+', step)}
      </View>
    </View>
  );
}

export function Divider() {
  const t = useTheme();
  return <View style={{ height: 1, backgroundColor: t.border + '55', marginVertical: 8 }} />;
}

export function Toggle({ label, done, onPress, sub, warnings }: { label: string; done: boolean; onPress: () => void; sub?: string; warnings?: string[] }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: done }} onPress={onPress} style={styles.toggle}>
      <View style={[styles.box, { borderColor: t.border, backgroundColor: done ? t.accent : 'transparent' }]}>
        {done ? <Text style={{ color: t.accentInk, fontSize: 16, fontFamily: FONTS.bodyBold }}>✓</Text> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Txt bold style={done ? { textDecorationLine: 'line-through', color: t.muted } : undefined}>
          {label}
        </Txt>
        {sub ? (
          <Txt muted size={14}>
            {sub}
          </Txt>
        ) : null}
        {warnings?.length ? (
          <Row wrap gap={4} style={{ marginTop: 2 }}>
            {warnings.map((w) => (
              <Chip key={w} small tone="warn" label={`⚠ ${w}`} />
            ))}
          </Row>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 2, borderRadius: 10, padding: 3, marginBottom: 12 },
  cardInner: { borderWidth: 1, borderRadius: 7, padding: 12, gap: 8 },
  cardHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  btn: { borderWidth: 1.5, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  btnBig: { paddingVertical: 16, borderRadius: 10 },
  chip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  chipSmall: { paddingHorizontal: 8, paddingVertical: 2 },
  stepBtn: { width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  toggle: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 8 },
  box: { width: 28, height: 28, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
});
