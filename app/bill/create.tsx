import { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  Pressable,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { Avatar } from '../../src/components/ui/Avatar';
import { colors } from '../../src/theme/colors';
import { spacing, radii } from '../../src/theme/spacing';
import { fontFamily, fontSize } from '../../src/theme/typography';
import { api } from '../../src/lib/api';
import { useAuthStore } from '../../src/stores/authStore';
import { useQueryClient } from '@tanstack/react-query';

const FOOD_EMOJI = ['🍜', '🍕', '🍣', '🍔', '🥘', '🍻', '☕', '🧁', '🥩', '🍝'];

interface PresignedResponse {
  upload_url: string;
  object_key: string;
  photo_id: string;
}

export default function CreateBillScreen() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [placeName, setPlaceName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [emoji, setEmoji] = useState('🍜');
  const [photos, setPhotos] = useState<{ uri: string; fileName: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const maxPhotos = user?.tier === 'pro' ? 5 : 2;

  const pickPhoto = async (useCamera: boolean) => {
    if (photos.length >= maxPhotos) {
      Alert.alert('Limit reached', `${maxPhotos} photos max on ${user?.tier} tier.`);
      return;
    }

    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      quality: 0.65,
      allowsEditing: false,
    };

    const result = useCamera
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);

    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];
    const fileName = `receipt_${Date.now()}.jpg`;
    setPhotos((prev) => [...prev, { uri: asset.uri, fileName }]);
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreate = async () => {
    if (!user) return;

    const amount = parseFloat(totalAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Invalid amount', 'Enter a valid total amount.');
      return;
    }

    setLoading(true);
    try {
      // 1. Create bill (backend generates invite code + adds host as member)
      const bill = await api.post<{ id: string }>('/bills', {
        title: placeName || null,
        place_name: placeName || null,
        total_amount: amount,
        currency: 'THB',
        emoji,
      });

      // 2. Upload receipt photos via presigned URLs (direct to R2)
      for (const photo of photos) {
        try {
          const presigned = await api.post<PresignedResponse>(
            `/bills/${bill.id}/photos/presign`
          );
          await api.uploadToPresignedUrl(presigned.upload_url, photo.uri);
        } catch {
          // Non-fatal — bill is created even if photo upload fails
        }
      }

      // 3. Invalidate bills cache
      queryClient.invalidateQueries({ queryKey: ['bills'] });

      // 4. Navigate to bill detail
      router.replace(`/bill/${bill.id}`);
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Could not create bill.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Text preset="body" color={colors.textTertiary}>Cancel</Text>
          </Pressable>
          <Text preset="heading">New Bill</Text>
          <View style={{ width: 50 }} />
        </View>

        {/* Emoji picker */}
        <View style={styles.emojiRow}>
          {FOOD_EMOJI.map((e) => (
            <Pressable
              key={e}
              onPress={() => setEmoji(e)}
              style={[
                styles.emojiOption,
                emoji === e && styles.emojiSelected,
              ]}
            >
              <Text style={styles.emojiText}>{e}</Text>
            </Pressable>
          ))}
        </View>

        {/* Place name */}
        <Input
          label="Place name"
          placeholder="Where did you eat?"
          value={placeName}
          onChangeText={setPlaceName}
        />

        {/* Total amount */}
        <View style={styles.amountSection}>
          <Text preset="label" color={colors.textSecondary}>
            Total amount
          </Text>
          <View style={styles.amountRow}>
            <Text preset="amount" color={colors.textTertiary}>฿</Text>
            <Input
              placeholder="0"
              value={totalAmount}
              onChangeText={setTotalAmount}
              keyboardType="decimal-pad"
              style={styles.amountInput}
            />
          </View>
        </View>

        {/* Receipt photos */}
        <View style={styles.photoSection}>
          <Text preset="label" color={colors.textSecondary}>
            Receipt photo ({photos.length}/{maxPhotos})
          </Text>
          <View style={styles.photoRow}>
            {photos.map((photo, i) => (
              <Pressable key={i} onPress={() => removePhoto(i)}>
                <Image source={{ uri: photo.uri }} style={styles.photoThumb} />
                <View style={styles.photoRemove}>
                  <Text style={styles.photoRemoveText}>×</Text>
                </View>
              </Pressable>
            ))}
            {photos.length < maxPhotos && (
              <View style={styles.photoButtons}>
                <Pressable
                  style={styles.photoAdd}
                  onPress={() => pickPhoto(true)}
                >
                  <Text style={styles.photoAddIcon}>📷</Text>
                </Pressable>
                <Pressable
                  style={styles.photoAdd}
                  onPress={() => pickPhoto(false)}
                >
                  <Text style={styles.photoAddIcon}>🖼️</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>

        {/* Create button */}
        <Button
          title="Create Bill"
          variant="primary"
          fullWidth
          loading={loading}
          disabled={!totalAmount}
          onPress={handleCreate}
        />
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    gap: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
  },
  emojiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  emojiOption: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surface1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiSelected: {
    backgroundColor: colors.goldSurface,
    borderWidth: 1.5,
    borderColor: colors.goldMuted,
  },
  emojiText: { fontSize: 22 },
  amountSection: { gap: spacing.sm },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  amountInput: {
    flex: 1,
    fontFamily: fontFamily.displayBlack,
    fontSize: fontSize['2xl'],
  },
  photoSection: { gap: spacing.md },
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  photoThumb: {
    width: 80,
    height: 80,
    borderRadius: radii.md,
  },
  photoRemove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.coralVivid,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoRemoveText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginTop: -1,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  photoAdd: {
    width: 80,
    height: 80,
    borderRadius: radii.md,
    backgroundColor: colors.surface2,
    borderWidth: 1.5,
    borderColor: colors.surface3,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoAddIcon: { fontSize: 28 },
});
