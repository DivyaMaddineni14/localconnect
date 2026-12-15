import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '@/theme';

export function ProviderAvatar({
  name,
  imageUrl,
  size,
  style,
}: {
  name: string;
  imageUrl: string;
  size: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`${name} profile photo`}
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: Math.round(size * 0.18) },
        style,
      ]}
    >
      {imageUrl && !imageFailed ? (
        <Image
          source={{ uri: imageUrl }}
          onError={() => setImageFailed(true)}
          style={styles.image}
        />
      ) : (
        <Text style={[styles.initials, { fontSize: Math.max(14, size * 0.28) }]}>{initials}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  image: { width: '100%', height: '100%' },
  initials: { color: colors.brand, fontWeight: '800' },
});
