import React, { useEffect, useState } from 'react';
import { View, Text, Button, Image, ScrollView, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import TextRecognition from 'react-native-text-recognition';
import * as Speech from 'expo-speech';
import { saveToLibrary, type LibraryItem, loadSettings } from '@/utils/storage';

export default function HomeScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [settingsRate, setSettingsRate] = useState(0.9);
  const [settingsPitch, setSettingsPitch] = useState(1.0);
  const [settingsLanguage, setSettingsLanguage] = useState('en-US');

  useEffect(() => {
    (async () => {
      const cam = await ImagePicker.requestCameraPermissionsAsync();
      setHasCameraPermission(cam.status === 'granted');
      const s = await loadSettings();
      setSettingsRate(s.rate);
      setSettingsPitch(s.pitch);
      setSettingsLanguage(s.language);
    })();
  }, []);

  const scanPage = async () => {
    if (hasCameraPermission === false) {
      Alert.alert('Camera permission needed', 'Please enable camera access in settings.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      const processed = await preprocessImage(uri);
      setImage(processed);
      await extractText(processed);
    }
  };

  const preprocessImage = async (uri: string) => {
    try {
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }],
        { compress: 0.9, format: ImageManipulator.SaveFormat.PNG }
      );
      return manipulated.uri;
    } catch {
      return uri;
    }
  };

  const extractText = async (uri: string) => {
    setLoading(true);
    try {
      const recognizedText = await TextRecognition.recognize(uri);
      setText(recognizedText.join(' '));
    } catch (err) {
      console.error(err);
      setText('Error reading text from image.');
    } finally {
      setLoading(false);
    }
  };

  const readText = () => {
    if (text) {
      Speech.speak(text, {
        language: settingsLanguage,
        pitch: settingsPitch,
        rate: settingsRate,
      });
    }
  };

  const stopReading = () => {
    Speech.stop();
  };

  const saveCurrent = async () => {
    if (!text) return;
    const item: LibraryItem = {
      id: `${Date.now()}`,
      imageUri: image,
      text,
      createdAt: Date.now(),
    };
    await saveToLibrary(item);
    Alert.alert('Saved', 'Scan saved to Library');
  };

  const rotateImageAndRescan = async () => {
    if (!image) return;
    const rotated = await ImageManipulator.manipulateAsync(image, [{ rotate: 90 }], {
      compress: 1,
      format: ImageManipulator.SaveFormat.PNG,
    });
    setImage(rotated.uri);
    await extractText(rotated.uri);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>📖 AI Book Reader</Text>
      <Button title="Scan Page" onPress={scanPage} />

      {image && <Image source={{ uri: image }} style={styles.image} />}

      {loading ? (
        <ActivityIndicator size="large" color="#007bff" style={{ marginTop: 20 }} />
      ) : (
        <>
          {text ? (
            <>
              <Text style={styles.text}>{text}</Text>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                <Button title="Read Aloud" onPress={readText} />
                <Button title="Stop" color="#dc3545" onPress={stopReading} />
                <Button title="Save to Library" onPress={saveCurrent} />
                <Button title="Rotate + Rescan" onPress={rotateImageAndRescan} />
              </View>
            </>
          ) : (
            <Text style={styles.note}>Scan a book page to extract and listen.</Text>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F8F9FA',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 20,
  },
  image: {
    width: 300,
    height: 400,
    marginVertical: 20,
    borderRadius: 10,
  },
  text: {
    marginTop: 10,
    fontSize: 16,
    textAlign: 'justify',
  },
  note: {
    color: '#666',
    marginTop: 20,
  },
});
