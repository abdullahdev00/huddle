import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
// @ts-ignore
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export interface ImagePickerButtonProps {
  label?: string;
  imageUri?: string;
  onImageSelected: (base64Image: string) => void;
  onImageRemoved: () => void;
}

export const ImagePickerButton: React.FC<ImagePickerButtonProps> = ({
  label = 'Event Cover Image',
  imageUri,
  onImageSelected,
  onImageRemoved,
}) => {
  const { colors, spacing, radius } = useTheme();
  const [loading, setLoading] = useState(false);

  const handlePickImage = async () => {
    try {
      setLoading(true);

      // Web / Browser environment: HTML5 File Selector
      if (typeof document !== 'undefined') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.style.display = 'none';

        input.onchange = (e: Event) => {
          const target = e.target as HTMLInputElement;
          const file = target?.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = () => {
              if (reader.result) {
                onImageSelected(reader.result.toString());
              }
              setLoading(false);
            };
            reader.onerror = () => setLoading(false);
            reader.readAsDataURL(file);
          } else {
            setLoading(false);
          }
        };

        document.body.appendChild(input);
        input.click();
        document.body.removeChild(input);
        return;
      }

      // Native Mobile environment: Expo ImagePicker
      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [16, 9],
          quality: 0.8,
          base64: true,
        });

        if (!result.canceled && result.assets?.[0]) {
          const asset = result.assets[0];
          const base64Data = asset.base64
            ? `data:image/jpeg;base64,${asset.base64}`
            : asset.uri;
          onImageSelected(base64Data);
        }
      } catch (nativeErr) {
        console.error('Native image picker error:', nativeErr);
        Alert.alert('Error', 'Could not open photo gallery.');
      }
    } catch (err) {
      console.error('Failed to pick image:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ marginBottom: spacing.md }}>
      {label && (
        <AppText
          variant="sm"
          weight="medium"
          color="secondary"
          style={{ marginBottom: spacing.xs }}
        >
          {label}
        </AppText>
      )}

      {imageUri ? (
        // Preview Banner View
        <View style={[styles.previewContainer, { borderRadius: radius.md, borderColor: colors.border }]}>
          <Image source={{ uri: imageUri }} style={styles.previewImage} contentFit="cover" />

          <View style={[styles.previewOverlay, { backgroundColor: colors.overlay }]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handlePickImage}
              style={[styles.actionBtn, { backgroundColor: colors.surfaceElevated, borderRadius: radius.sm }]}
            >
              <Ionicons name="camera-outline" size={16} color={colors.textPrimary} />
              <AppText variant="xs" weight="semibold" style={{ marginLeft: 4 }}>
                Change
              </AppText>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onImageRemoved}
              style={[styles.actionBtn, { backgroundColor: colors.danger, borderRadius: radius.sm }]}
            >
              <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
              <AppText variant="xs" weight="semibold" customColor="#FFFFFF" style={{ marginLeft: 4 }}>
                Remove
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        // Upload Button Placeholder
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handlePickImage}
          disabled={loading}
          style={[
            styles.uploadBox,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderRadius: radius.md,
              padding: spacing.md,
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.accent} />
          ) : (
            <>
              <View style={[styles.iconCircle, { backgroundColor: colors.accentLight, borderRadius: radius.full }]}>
                <Ionicons name="cloud-upload-outline" size={24} color={colors.accent} />
              </View>
              <AppText variant="sm" weight="semibold" color="primary" style={{ marginTop: spacing.xs }}>
                Upload Event Banner / Cover Image
              </AppText>
              <AppText variant="xs" color="secondary" align="center" style={{ marginTop: 2 }}>
                Tap to choose image from Gallery
              </AppText>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  uploadBox: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    height: 140,
  },
  iconCircle: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewContainer: {
    height: 160,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewOverlay: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    gap: 8,
    padding: 4,
    borderRadius: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
