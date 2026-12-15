import { useEffect, useState } from 'react';
import { Image, StyleSheet, View, type ImageStyle, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getServiceImageUrl } from './service-images';

export function ServiceImage({
  name,
  categoryId,
  imageUrl,
  style,
  imageStyle,
}: {
  name: string;
  categoryId?: string;
  imageUrl?: string;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
}) {
  const uri = getServiceImageUrl(name, categoryId) ?? imageUrl;
  const [failedUri, setFailedUri] = useState('');
  const imageFailed = !uri || failedUri === uri;

  useEffect(() => {
    setFailedUri('');
  }, [uri]);

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`${name} service image`}
      style={[styles.container, style]}
    >
      {uri && !imageFailed ? (
        <Image source={{ uri }} onError={() => setFailedUri(uri)} style={[StyleSheet.absoluteFill, imageStyle]} resizeMode="cover" />
      ) : (
        <Ionicons name="image-outline" size={24} color="#2563EB" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#EFF6FF',
  },
});
