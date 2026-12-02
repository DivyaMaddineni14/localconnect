import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface TabBarIconProps {
  /** Base icon name (Ionicons outline variant is auto-selected when unfocused). */
  name: IconName;
  focused: boolean;
  size: number;
  color?: string;
}

/**
 * Renders a tab bar icon, using the filled variant when the tab is focused
 * and the outline variant otherwise.
 */
export function TabBarIcon({ name, focused, size, color }: TabBarIconProps) {
  const iconName = focused ? name : (`${name}-outline` as IconName);
  return <Ionicons name={iconName} size={size} color={color} />;
}
