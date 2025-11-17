import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Image,
    Pressable,
    StyleProp,
    StyleSheet,
    Text,
    View,
    ViewStyle,
} from 'react-native';

import { COLORS } from '../../constants/colors';

interface TopMenuProps {
  name: string;
  role: string;
  avatarUrl?: string;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}

const TopMenu: React.FC<TopMenuProps> = ({
  name,
  role,
  avatarUrl,
  style,
  onPress,
}) => {
  return (
    <Pressable
      style={[styles.container, style]}
      onPress={onPress}
      android_ripple={{ color: '#00000010' }}
    >
      <View style={styles.profileRow}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Ionicons name="person" size={22} color={COLORS.textPrimary} />
          </View>
        )}
        <View>
          <Text style={styles.profileName}>{name}</Text>
          <Text style={styles.profileRole}>{role}</Text>
        </View>
      </View>
    </Pressable>
  );
};

export default TopMenu;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  avatarFallback: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  profileRole: {
    fontSize: 11,
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
  },
});
