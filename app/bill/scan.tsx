import { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing, radii } from '../../src/theme/spacing';

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);

    // Parse invite code from URL: https://chippin.app/r/BKR-472
    const match = data.match(/\/r\/([A-Z0-9-]+)/i);
    if (match?.[1]) {
      router.replace({
        pathname: '/bill/join',
        params: { code: match[1] },
      });
    } else {
      Alert.alert('Invalid QR', 'This QR code is not a Chippin invite.');
      setScanned(false);
    }
  };

  if (!permission?.granted) {
    return (
      <ScreenWrapper>
        <View style={styles.permissionContainer}>
          <Text preset="heading">Camera Access</Text>
          <Text preset="body" color={colors.textSecondary}>
            We need camera access to scan QR codes.
          </Text>
          <Button
            title="Grant Permission"
            variant="primary"
            onPress={requestPermission}
          />
          <Button
            title="Cancel"
            variant="ghost"
            onPress={() => router.back()}
          />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        onBarcodeScanned={handleBarCodeScanned}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        <Text preset="heading" color="#fff" style={styles.overlayText}>
          Scan invite QR code
        </Text>
        <View style={styles.scanFrame} />
        <Button
          title="Cancel"
          variant="ghost"
          onPress={() => router.back()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  camera: { flex: 1 },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xl,
    padding: spacing.xl,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    gap: spacing.xl,
  },
  overlayText: {
    textAlign: 'center',
  },
  scanFrame: {
    width: 240,
    height: 240,
    borderWidth: 2,
    borderColor: colors.goldVivid,
    borderRadius: radii.lg,
  },
});
