import { FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import {
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

import { COLORS } from '../../constants/colors';

type IconFamily = 'Ionicons' | 'MaterialIcons' | 'FontAwesome5';

export interface BottomMenuItem {
  key: string;
  icon: string;
  family?: IconFamily;
}

interface BottomMenuProps {
  items: BottomMenuItem[];
  activeKey?: string;
  onTabPress?: (key: string) => void;
  style?: StyleProp<ViewStyle>;
}

const IconMap = {
  Ionicons,
  MaterialIcons,
  FontAwesome5,
} as const;

const BottomMenu: React.FC<BottomMenuProps> = ({
  items,
  activeKey,
  onTabPress,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      {items.map(item => {
        const IconComponent = IconMap[item.family ?? 'Ionicons'];
        const isActive = activeKey === item.key;

        return (
          <TouchableOpacity
            key={item.key}
            style={[styles.tabItem, isActive && styles.activeTab]}
            onPress={() => onTabPress?.(item.key)}
          >
            <IconComponent
              name={item.icon as never}
              size={22}
              color={isActive ? COLORS.accent : COLORS.textSecondary}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default BottomMenu;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  tabItem: {
    padding: 6,
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: COLORS.card,
  },
});
