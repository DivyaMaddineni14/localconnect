import type { ReactNode } from 'react';
import { Pressable, type PressableProps } from 'react-native';

interface TabBarButtonProps extends PressableProps {
  href?: string;
  children?: ReactNode;
}

/**
 * Tab bar button with the Android ripple disabled, so tapping a tab does
 * not flash a round highlight circle behind the icon.
 */
export function TabBarButton({ children, ...props }: TabBarButtonProps) {
  return (
    <Pressable {...props} android_ripple={{ color: 'transparent', borderless: false }}>
      {children}
    </Pressable>
  );
}
