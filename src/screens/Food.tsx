import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Chip, Field, ProgressBar, Row, Title, Txt } from '../components/ui';
import { shortDate } from '../logic/dates';
import { useProfile, useStore } from '../store/store';
import { useToday } from '../store/useSheet';
import { useTheme } from '../theme';

const num = (s: string) => {
  const n = parseFloat(s.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

export function Food() {
  const t = useTheme();
  const date = useToday();
  const p = useProfile();
  const st = useStore.getState();
  const [name, setName] = useState('');
  const [protein, setProtein] = useState('');
  const [cal, setCal] = useState('');
  const [bw, setBw] = useState('');
  const [gP, setGP] = useState(String(p.foodGoals.protein));
  const [gC, setGC] = useState(String(p.foodGoals.calories));
  const today = p.food.filter((f) => f.date === date);
  const pTotal = today.reduce((n, f) => n + f.protein, 0);
  const cTotal = today.reduce((n, f) => n + f.calories, 0);
  return (
    <View>
      <Title size={22} style={{ marginBottom: 8 }}>
        Food
      </Title>
      <Card title="Today">
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt bold>Protein</Txt>
          <Txt style={pTotal >= p.foodGoals.protein ? { color: t.good } : undefined}>
            {pTotal} / {p.foodGoals.protein} g
          </Txt>
        </Row>
        <ProgressBar value={pTotal} max={p.foodGoals.protein} color={pTotal >= p.foodGoals.protein ? t.good : t.gold} height={12} />
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt bold>Calories</Txt>
          <Txt>
            {cTotal} / {p.foodGoals.calories}
          </Txt>
        </Row>
        <ProgressBar value={cTotal} max={p.foodGoals.calories} height={12} />
      </Card>
      <Card title="Add food">
        <Field label="Name" value={name} onChangeText={setName} placeholder="Chicken breast" />
        <Row>
          <Field label="Protein (g)" width="48%" keyboardType="numeric" value={protein} onChangeText={setProtein} />
          <Field label="Calories" width="48%" keyboardType="numeric" value={cal} onChangeText={setCal} />
        </Row>
        <Button
          label="Add"
          disabled={!name.trim()}
          onPress={() => {
            st.addFood({ date, name: name.trim(), protein: num(protein), calories: num(cal) });
            setName('');
            setProtein('');
            setCal('');
          }}
        />
        {today.map((f) => (
          <Row key={f.id} style={{ justifyContent: 'space-between' }}>
            <Txt style={{ flex: 1 }}>{f.name}</Txt>
            <Txt muted>
              {f.protein} g · {f.calories} cal
            </Txt>
            <Chip small label="remove" onPress={() => st.removeFood(f.id)} />
          </Row>
        ))}
      </Card>
      <Card title="Goals">
        <Row>
          <Field label="Protein goal (g)" width="48%" keyboardType="numeric" value={gP} onChangeText={setGP} />
          <Field label="Calorie goal" width="48%" keyboardType="numeric" value={gC} onChangeText={setGC} />
        </Row>
        <Button
          kind="ghost"
          label="Save goals"
          onPress={() => st.setFoodGoals({ protein: num(gP) || 160, calories: num(gC) || 2400 })}
        />
      </Card>
      <Card title="Bodyweight">
        <Row>
          <Field width="60%" keyboardType="numeric" placeholder="lb" value={bw} onChangeText={setBw} />
          <Button
            label="Log"
            disabled={!num(bw)}
            onPress={() => {
              st.addBodyweight(date, num(bw));
              setBw('');
            }}
          />
        </Row>
        {[...p.bodyweight]
          .reverse()
          .slice(0, 10)
          .map((b) => (
            <Row key={b.id} style={{ justifyContent: 'space-between' }}>
              <Txt>{shortDate(b.date)}</Txt>
              <Txt bold>{b.lb} lb</Txt>
              <Chip small label="remove" onPress={() => st.removeBodyweight(b.id)} />
            </Row>
          ))}
      </Card>
    </View>
  );
}
