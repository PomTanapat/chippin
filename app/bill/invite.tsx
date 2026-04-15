import { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Share,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { colors } from '../../src/theme/colors';
import { spacing, radii } from '../../src/theme/spacing';

export default function InviteScreen() {
  const { billId, inviteCode } = useLocalSearchParams<{
    billId: string;
    inviteCode: string;
  }>();

  const shareUrl = `https://chippin.app/r/${inviteCode}`;

  const handleShare = async () => {
    await Share.share({
      message: `Join my bill on Chippin! Use code: ${inviteCode}\n${shareUrl}`,
    });
  };

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text preset="heading">Invite People</Text>
          <Text preset="body" color={colors.textSecondary}>
            Share the QR code or invite code with your friends.
          </Text>
        </View>

        {/* QR Code */}
        <Card style={styles.qrCard}>
          <View style={styles.qrWrapper}>
            <QRCode
              value={shareUrl}
              size={200}
              backgroundColor={colors.surface1}
              color={colors.textPrimary}
            />
          </View>
          <Text preset="heading" color={colors.goldVivid} style={styles.code}>
            {inviteCode}
          </Text>
          <Text preset="caption" color={colors.textTertiary}>
            Code expires in 4 hours
          </Text>
        </Card>

        {/* Share options */}
        <View style={styles.actions}>
          <Button
            title="Share via LINE / WhatsApp"
            variant="primary"
            fullWidth
            onPress={handleShare}
          />
          <Button
            title="Scan someone's QR"
            variant="secondary"
            fullWidth
            onPress={() =>
              router.push({
                pathname: '/bill/scan',
                params: { billId },
              })
            }
          />
          <Button
            title="Add by phone number"
            variant="secondary"
            fullWidth
            onPress={() =>
              router.push({
                pathname: '/bill/add-member',
                params: { billId, mode: 'phone' },
              })
            }
          />
          <Button
            title="Add guest by name"
            variant="ghost"
            onPress={() =>
              router.push({
                pathname: '/bill/add-member',
                params: { billId, mode: 'guest' },
              })
            }
          />
        </View>

        <Button
          title="Done"
          variant="ghost"
          onPress={() => router.back()}
        />
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    paddingBottom: spacing['3xl'],
    paddingTop: spacing.xl,
  },
  header: {
    gap: spacing.sm,
  },
  qrCard: {
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  qrWrapper: {
    padding: spacing.lg,
    backgroundColor: colors.surface1,
    borderRadius: radii.lg,
  },
  code: {
    letterSpacing: 4,
    textAlign: 'center',
  },
  actions: {
    gap: spacing.md,
  },
});
