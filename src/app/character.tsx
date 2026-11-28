import React, { useState } from 'react';
import { Alert, Platform, ScrollView, View } from 'react-native';
import { CharacterHeader } from '../components/CharacterHeader';
import { Button, Card, Chip, Field, Row, Txt } from '../components/ui';
import { useProfile, useStore } from '../store/store';
import { useTheme } from '../theme';

export default function CharacterScreen() {
  const t = useTheme();
  const p = useProfile();
  const profiles = useStore((s) => s.profiles);
  const activeId = useStore((s) => s.activeId);
  const st = useStore.getState();
  const [name, setName] = useState(p.character.name);
  const [limits, setLimits] = useState(p.character.limits);
  const [newName, setNewName] = useState('');

  // Keep the form in sync when switching profiles.
  const [shownId, setShownId] = useState(p.id);
  if (shownId !== p.id) {
    setShownId(p.id);
    setName(p.character.name);
    setLimits(p.character.limits);
  }

  const remove = (id: string, label: string) => {
    const go = () => st.deleteProfile(id);
    if (Platform.OS === 'web') {
      if (window.confirm(`Delete ${label} and all their logs?`)) go();
    } else Alert.alert('Delete profile?', `${label} and all their logs will be deleted.`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: go }]);
  };

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 12, paddingBottom: 40 }}>
      <CharacterHeader />
      <Card title="My character">
        <Field label="Name" value={name} onChangeText={setName} />
        <Field
          label="Injuries and limits"
          value={limits}
          onChangeText={setLimits}
          multiline
          style={{ minHeight: 110, textAlignVertical: 'top' }}
          placeholder="e.g. sore shoulder: avoid heavy overhead pressing"
        />
        <Txt muted size={13}>
          Class: Fighter (more classes later). Limits are shared with Ask Claude when it is enabled.
        </Txt>
        <Button label="Save" onPress={() => st.updateCharacter({ name: name.trim() || 'Adventurer', limits })} />
      </Card>
      <Card title="Party (profiles on this phone)">
        {Object.values(profiles).map((x) => (
          <Row key={x.id} style={{ justifyContent: 'space-between' }}>
            <Chip label={x.character.name} active={x.id === activeId} onPress={() => st.switchProfile(x.id)} />
            <View style={{ flex: 1 }} />
            {Object.keys(profiles).length > 1 ? <Button kind="danger" label="Delete" onPress={() => remove(x.id, x.character.name)} /> : null}
          </Row>
        ))}
        <Field label="Add a person (starts with an empty sheet)" value={newName} onChangeText={setNewName} placeholder="Name" />
        <Button
          kind="ghost"
          label="Add profile"
          disabled={!newName.trim()}
          onPress={() => {
            st.addProfile(newName.trim());
            setNewName('');
          }}
        />
      </Card>
    </ScrollView>
  );
}
