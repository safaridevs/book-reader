import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import * as Speech from 'expo-speech';
import { deleteFromLibrary, loadLibrary, loadSettings, type LibraryItem } from '@/utils/storage';

export default function LibraryScreen() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [rate, setRate] = useState(0.9);
  const [pitch, setPitch] = useState(1.0);
  const [language, setLanguage] = useState('en-US');

  const load = useCallback(async () => {
    setRefreshing(true);
    const [list, settings] = await Promise.all([loadLibrary(), loadSettings()]);
    setItems(list);
    setRate(settings.rate);
    setPitch(settings.pitch);
    setLanguage(settings.language);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const speak = (text: string) => {
    if (!text) return;
    Speech.speak(text, { rate, pitch, language });
  };

  const remove = async (id: string) => {
    await deleteFromLibrary(id);
    Alert.alert('Deleted', 'Item removed from library');
    load();
  };

  return (
    <FlatList
      contentContainerStyle={{ padding: 16 }}
      data={items}
      keyExtractor={(i) => i.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
      ListEmptyComponent={() => (
        <View style={{ flex: 1, alignItems: 'center', marginTop: 40 }}>
          <Text>📚 No saved scans yet</Text>
        </View>
      )}
      renderItem={({ item }) => (
        <View
          style={{
            padding: 12,
            borderRadius: 8,
            backgroundColor: '#fff',
            marginBottom: 12,
            shadowColor: '#000',
            shadowOpacity: 0.05,
            shadowRadius: 6,
            elevation: 1,
          }}>
          {item.imageUri ? (
            <Image source={{ uri: item.imageUri }} style={{ width: '100%', height: 160, borderRadius: 6 }} />
          ) : null}
          <Text style={{ marginTop: 8 }} numberOfLines={3}>
            {item.text}
          </Text>
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
            <TouchableOpacity onPress={() => speak(item.text)}>
              <Text style={{ color: '#0a7ea4' }}>Read</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => remove(item.id)}>
              <Text style={{ color: '#dc3545' }}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    />
  );
}
