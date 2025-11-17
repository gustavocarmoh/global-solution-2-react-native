import * as Linking from 'expo-linking';
import React from 'react';
import {
  GestureResponderEvent,
  StyleSheet,
  Text,
  TextProps,
} from 'react-native';

import { COLORS } from '../constants/colors';

type ExternalLinkProps = TextProps & {
  href: string;
};

const ExternalLink: React.FC<ExternalLinkProps> = ({
  href,
  style,
  children,
  onPress,
  ...rest
}) => {
  const handlePress = async (event: GestureResponderEvent) => {
    onPress?.(event);
    try {
      await Linking.openURL(href);
    } catch (error) {
      console.warn(`Não foi possível abrir a URL: ${href}`, error);
    }
  };

  return (
    <Text
      {...rest}
      onPress={handlePress}
      accessibilityRole="link"
      style={[styles.link, style]}
    >
      {children ?? href}
    </Text>
  );
};

const styles = StyleSheet.create({
  link: {
    color: COLORS.accent,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

export default ExternalLink;
export { ExternalLink };
