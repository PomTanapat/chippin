import { View, Image, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { fontSize, fontFamily } from '../../theme/typography';
import { Text } from './Text';

interface AvatarProps {
  size?: number;
  emoji?: string;
  imageUri?: string;
  name?: string;
}

function getInitial(name: string): string {
  return name.charAt(0).toUpperCase();
}

export function Avatar({
  size = 40,
  emoji,
  imageUri,
  name,
}: AvatarProps) {
  const borderRadius = size / 2;

  if (imageUri) {
    return (
      <Image
        source={{ uri: imageUri }}
        style={[styles.image, { width: size, height: size, borderRadius }]}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius,
        },
      ]}
    >
      <Text
        style={{
          fontSize: emoji ? size * 0.55 : size * 0.4,
          fontFamily: fontFamily.bodySemiBold,
          color: colors.goldVivid,
        }}
      >
        {emoji ?? (name ? getInitial(name) : '?')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    resizeMode: 'cover',
  },
  fallback: {
    backgroundColor: colors.goldSurface,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
