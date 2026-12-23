import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

// Lets the person choose or take a photo, and makes it a small square. Returns {img}, {error} or {} when they cancel.
export async function getPhoto(camera) {
  try {
    if (camera) { const p = await ImagePicker.requestCameraPermissionsAsync(); if (!p.granted) return { error: 'Allow the camera in your phone’s settings, or choose a photo from the gallery.' }; }
    const o = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: .8, cameraType: ImagePicker.CameraType?.front };
    const r = await (camera ? ImagePicker.launchCameraAsync(o) : ImagePicker.launchImageLibraryAsync(o)); if (r.canceled || !r.assets?.[0]) return {};
    const { uri, width: w, height: h } = r.assets[0], n = Math.min(w, h); let c = ImageManipulator.manipulate(uri);
    if (w && h && w !== h) c = c.crop({ originX: Math.floor((w - n) / 2), originY: Math.floor((h - n) / 2), width: n, height: n });
    const x = await (await c.resize({ width: 256, height: 256 }).renderAsync()).saveAsync({ base64: true, compress: .7, format: SaveFormat.JPEG });
    const img = 'data:image/jpeg;base64,' + x.base64.replace(/\s/g, ''); return img.length > 60000 ? { error: 'This photo is too big. Please choose another one.' } : { img };
  } catch { return { error: 'This photo could not be opened. Please try another one.' }; }
}
