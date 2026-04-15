import { useState } from 'react';
import { View, StyleSheet, Alert, FlatList, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { Avatar } from '../../src/components/ui/Avatar';
import { Card } from '../../src/components/ui/Card';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { api } from '../../src/lib/api';
import type { User } from '../../src/types/database';

export default function AddMemberScreen() {
  const { billId, mode } = useLocalSearchParams<{
    billId: string;
    mode: 'phone' | 'guest';
  }>();

  const [guestName, setGuestName] = useState('');
  const [phoneQuery, setPhoneQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const searchByPhone = async () => {
    if (phoneQuery.length < 8) {
      Alert.alert('Enter phone', 'Enter at least 8 digits.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.get<User[]>(`/users/search?phone=${encodeURIComponent(phoneQuery)}`);
      setSearchResults(data);
      if (!data.length) {
        Alert.alert('No results', 'No users found with that number.');
      }
    } finally {
      setLoading(false);
    }
  };

  const addUserToBill = async (targetUser: User) => {
    try {
      // The API doesn't have a direct "add user by ID" endpoint yet,
      // so we add as a guest with their name for now
      await api.post(`/bills/${billId}/members`, {
        display_name: targetUser.display_name ?? 'Member',
      });
      Alert.alert('Added', `${targetUser.display_name} has been added to the bill.`);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const addGuest = async () => {
    const name = guestName.trim();
    if (name.length < 2) {
      Alert.alert('Name too short', 'Enter at least 2 characters.');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/bills/${billId}/members`, {
        display_name: name,
      });
      Alert.alert('Added', `${name} has been added as a guest.`);
      setGuestName('');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <Text preset="heading">
          {mode === 'guest' ? 'Add Guest' : 'Find by Phone'}
        </Text>

        {mode === 'guest' ? (
          <>
            <Input
              label="Guest name"
              placeholder="e.g. Ploy's friend"
              value={guestName}
              onChangeText={setGuestName}
              autoFocus
            />
            <Button
              title="Add Guest"
              variant="primary"
              fullWidth
              loading={loading}
              onPress={addGuest}
            />
          </>
        ) : (
          <>
            <Input
              label="Phone number"
              placeholder="+66..."
              value={phoneQuery}
              onChangeText={setPhoneQuery}
              keyboardType="phone-pad"
              autoFocus
            />
            <Button
              title="Search"
              variant="primary"
              fullWidth
              loading={loading}
              onPress={searchByPhone}
            />

            <FlatList
              data={searchResults}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable onPress={() => addUserToBill(item)}>
                  <Card style={styles.resultCard}>
                    <View style={styles.resultRow}>
                      <Avatar size={36} name={item.display_name ?? '?'} />
                      <View style={styles.resultInfo}>
                        <Text preset="label">{item.display_name}</Text>
                        <Text preset="caption" color={colors.textTertiary}>
                          {item.phone_number}
                        </Text>
                      </View>
                      <Text preset="label" color={colors.goldSoft}>+ Add</Text>
                    </View>
                  </Card>
                </Pressable>
              )}
            />
          </>
        )}

        <Button
          title="Done"
          variant="ghost"
          onPress={() => router.back()}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing.xl,
    gap: spacing.xl,
  },
  resultCard: {
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  resultInfo: {
    flex: 1,
    gap: 2,
  },
});
