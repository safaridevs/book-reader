import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import { loadSettings, saveSettings } from '@/utils/storage';

export default function SettingsScreen() {
  const [rate, setRate] = useState('0.9');
  const [pitch, setPitch] = useState('1.0');
  const [language, setLanguage] = useState('en-US');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await loadSettings();
      setRate(String(s.rate));
      setPitch(String(s.pitch));
      setLanguage(s.language);
    })();
  }, []);

  const onSave = async () => {
    setSaving(true);
    const r = Math.max(0.1, Math.min(2, Number(rate) || 0.9));
    const p = Math.max(0.1, Math.min(2, Number(pitch) || 1.0));
    await saveSettings({ rate: r, pitch: p, language: language || 'en-US' });
    setSaving(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reader Settings</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Rate (0.1-2):</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={rate}
          onChangeText={setRate}
        />
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Pitch (0.1-2):</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={pitch}
          onChangeText={setPitch}
        />
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Language (e.g., en-US):</Text>
        <TextInput style={styles.input} value={language} onChangeText={setLanguage} />
      </View>
      <Button title={saving ? 'Saving…' : 'Save'} onPress={onSave} disabled={saving} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  row: {
    marginBottom: 12,
  },
  label: {
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
  },
});
