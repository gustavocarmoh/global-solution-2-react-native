import {
  setBackgroundColorAsync,
  setButtonStyleAsync,
} from 'expo-navigation-bar';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Platform } from 'react-native';

type ButtonStyle = 'light' | 'dark';

/**
 * Applies Android navigation bar styling when the screen is focused.
 */
export function useNavigationBarStyle(
  color: string,
  buttonStyle: ButtonStyle = 'dark'
) {
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') {
        return;
      }

      if (Platform.Version >= 29) {
        return;
      }

      let isMounted = true;

      const applyNavigationBar = async () => {
        try {
          await setBackgroundColorAsync(color);
          await setButtonStyleAsync(buttonStyle);
        } catch (error) {
          console.warn('Failed to update Android navigation bar.', error);
        }
      };

      if (isMounted) {
        applyNavigationBar();
      }

      return () => {
        isMounted = false;
      };
    }, [color, buttonStyle])
  );
}
