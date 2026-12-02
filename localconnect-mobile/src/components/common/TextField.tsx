import { useState } from 'react';
import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { colors, radius, spacing } from '@/theme';

interface TextFieldProps extends TextInputProps {
  label?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

export function TextField({ label, leadingIcon, trailingIcon, style, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.shell, focused && styles.shellFocused]}>
        {leadingIcon ? <View style={styles.leadingIcon}>{leadingIcon}</View> : null}
        <TextInput
          {...rest}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={colors.inactive}
          style={[
            styles.input,
            {
              paddingLeft: leadingIcon ? spacing.sm : spacing.lg,
              paddingRight: trailingIcon ? spacing.sm : spacing.lg,
            },
            style,
          ]}
        />
        {trailingIcon ? <View style={styles.trailingIcon}>{trailingIcon}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { fontSize: 13, fontWeight: '600', color: colors.text },
  shell: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  shellFocused: { borderColor: colors.brand, borderWidth: 1.5 },
  input: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.text,
  },
  leadingIcon: { paddingLeft: spacing.lg },
  trailingIcon: { paddingRight: spacing.lg },
});
