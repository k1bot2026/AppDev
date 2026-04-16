# Native Features Skill

## Overzicht

Expo biedt kant-en-klare modules voor native device features. Dit document beschrijft hoe je de meest gebruikte native features implementeert.

## Camera

```bash
npx expo install expo-camera
```

```typescript
import { CameraView, useCameraPermissions } from 'expo-camera';

function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  if (!permission?.granted) {
    return <Button label="Camera toestemming geven" onPress={requestPermission} />;
  }

  const takePicture = async () => {
    const photo = await cameraRef.current?.takePictureAsync();
    console.log(photo?.uri);
  };

  return (
    <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back">
      <Button label="Foto nemen" onPress={takePicture} />
    </CameraView>
  );
}
```

## Image Picker (Foto's uit bibliotheek)

```bash
npx expo install expo-image-picker
```

```typescript
import * as ImagePicker from 'expo-image-picker';

async function pickImage() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (!result.canceled) {
    return result.assets[0].uri;
  }
}
```

## Locatie / GPS

```bash
npx expo install expo-location
```

```typescript
import * as Location from 'expo-location';

async function getCurrentLocation() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return null;

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  };
}
```

## Push Notifications

```bash
npx expo install expo-notifications expo-device expo-constants
```

Zie `agents/backend-dev.md` voor volledige implementatie.

## Biometric Authentication

```bash
npx expo install expo-local-authentication
```

```typescript
import * as LocalAuthentication from 'expo-local-authentication';

async function authenticateWithBiometrics() {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();

  if (!hasHardware || !isEnrolled) return false;

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Bevestig je identiteit',
    cancelLabel: 'Annuleer',
    fallbackLabel: 'Gebruik wachtwoord',
  });

  return result.success;
}
```

## Secure Storage

```bash
npx expo install expo-secure-store
```

```typescript
import * as SecureStore from 'expo-secure-store';

// Opslaan (voor tokens, wachtwoorden, etc.)
await SecureStore.setItemAsync('auth_token', token);

// Ophalen
const token = await SecureStore.getItemAsync('auth_token');

// Verwijderen
await SecureStore.deleteItemAsync('auth_token');
```

## Haptic Feedback

```bash
npx expo install expo-haptics
```

```typescript
import * as Haptics from 'expo-haptics';

// Light tap feedback
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

// Selection feedback
Haptics.selectionAsync();

// Notification feedback
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
```

## Share

```typescript
import { Share } from 'react-native';

async function shareContent() {
  await Share.share({
    message: 'Bekijk deze geweldige app!',
    url: 'https://myapp.com/item/123', // Alleen iOS
    title: 'Deel dit item',
  });
}
```

## Clipboard

```bash
npx expo install expo-clipboard
```

```typescript
import * as Clipboard from 'expo-clipboard';

await Clipboard.setStringAsync('Gekopieerde tekst');
const text = await Clipboard.getStringAsync();
```

## Linking (Open externe URLs/apps)

```typescript
import { Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

// Open in standaard browser
await Linking.openURL('https://example.com');

// Open in in-app browser
await WebBrowser.openBrowserAsync('https://example.com');

// Bellen
await Linking.openURL('tel:+31612345678');

// Email
await Linking.openURL('mailto:info@example.com');

// Maps
await Linking.openURL('maps://app?daddr=52.3676,4.9041');
```

## Permissions Overzicht

| Feature | iOS Permission | Android Permission |
|---|---|---|
| Camera | NSCameraUsageDescription | CAMERA |
| Foto's | NSPhotoLibraryUsageDescription | READ_EXTERNAL_STORAGE |
| Locatie | NSLocationWhenInUseUsageDescription | ACCESS_FINE_LOCATION |
| Notifications | Automatisch via expo-notifications | POST_NOTIFICATIONS |
| Biometrics | NSFaceIDUsageDescription | USE_BIOMETRIC |
| Microfoon | NSMicrophoneUsageDescription | RECORD_AUDIO |
| Contacten | NSContactsUsageDescription | READ_CONTACTS |

**Belangrijk**: Beschrijf ALTIJD in de permission string WAAROM je app deze toegang nodig heeft. Apple rejecteert apps met generieke of ontbrekende descriptions.
