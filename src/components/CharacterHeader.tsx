import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ABILITY_KEYS, modifier } from '../logic/game';
import { useProfile } from '../store/store';
import { useSheet } from '../store/useSheet';
import { FONTS, useTheme } from '../theme';
import { ProgressBar, Row, Title, Txt } from './ui';

const fmtMod = (m: number) => (m >= 0 ? `+${m}` : `${m}`);

/** The character-sheet header shown on every main screen. */
export function CharacterHeader() {
  const t = useTheme();
  const profile = useProfile();
  const sheet = useSheet();
  const into = sheet.xp.total - sheet.levelStart;
  const need = sheet.nextLevel - sheet.levelStart;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Open character" onPress={() => router.push('/character')}>
      <View style={[styles.box, { borderColor: t.border, backgroundColor: t.card }]}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Title size={20}>{profile.character.name || 'Adventurer'}</Title>
            <Txt muted size={14}>
              Level {sheet.level} Fighter · {sheet.xp.total} XP
            </Txt>
          </View>
          <View style={[styles.streak, { borderColor: t.gold }]}>
            <Title size={18} color={t.gold}>
              {sheet.streak}
            </Title>
            <Txt muted size={11}>
              wk streak
            </Txt>
          </View>
        </Row>
        <View style={{ marginTop: 6 }}>
          <ProgressBar value={into} max={need} />
          <Txt muted size={12} style={{ textAlign: 'right' }}>
            {into} / {need} to level {sheet.level + 1}
          </Txt>
        </View>
        <Row style={{ justifyContent: 'space-between', marginTop: 4 }} gap={4}>
          {ABILITY_KEYS.map((k) => (
            <View key={k} style={[styles.ability, { borderColor: t.border, backgroundColor: t.cardAlt }]}>
              <Txt size={11} muted style={{ fontFamily: FONTS.head }}>
                {k}
              </Txt>
              <Title size={18}>{sheet.abilities[k]}</Title>
              <Txt size={12} bold>
                {fmtMod(modifier(sheet.abilities[k]))}
              </Txt>
            </View>
          ))}
        </Row>
        <Txt size={14} style={{ marginTop: 6 }}>
          <Txt bold size={14}>
            Conditions:{' '}
          </Txt>
          {sheet.conditions.length ? (
            <Txt size={14} style={{ color: t.danger }}>
              {sheet.conditions.map((c) => `Sore ${c.area} (${c.level}/10)`).join(', ')}
            </Txt>
          ) : (
            <Txt size={14} muted italic>
              None
            </Txt>
          )}
        </Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 2, borderRadius: 10, padding: 10, marginBottom: 8 },
  streak: { borderWidth: 1.5, borderRadius: 24, width: 56, height: 48, alignItems: 'center', justifyContent: 'center' },
  ability: { flex: 1, alignItems: 'center', borderWidth: 1, borderRadius: 8, paddingVertical: 3 },
});
