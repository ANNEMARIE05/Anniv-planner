import { type ReactNode, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = TextInputProps & {
  label?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
};

export function ChampTexte({
  label,
  hint,
  leftIcon,
  rightElement,
  style,
  multiline,
  onFocus,
  onBlur,
  ...rest
}: Props) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      {label ? (
        <Text style={[styles.label, { color: theme.text, fontFamily: Fonts.semibold }]}>
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: focused ? theme.backgroundElement : theme.input,
            borderColor: focused ? theme.primary : theme.border,
            borderWidth: focused ? 1.5 : 1,
            minHeight: multiline ? 108 : 44,
            alignItems: multiline ? 'flex-start' : 'center',
          },
        ]}>
        {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}
        <TextInput
          placeholderTextColor={theme.textTertiary}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            Platform.OS === 'web' && (styles.webNoOutline as object),
            {
              color: theme.text,
              fontFamily: Fonts.regular,
              minHeight: multiline ? 96 : 42,
              textAlignVertical: multiline ? 'top' : 'center',
            },
            style,
          ]}
          {...rest}
        />
        {rightElement ? <View style={styles.rightElement}>{rightElement}</View> : null}
      </View>
      {hint ? (
        <Text style={[styles.hint, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 5 },
  label: { fontSize: 13, letterSpacing: -0.1 },
  field: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    paddingHorizontal: 11,
  },
  leftIcon: {
    marginRight: 8,
    justifyContent: 'center',
  },
  rightElement: {
    marginLeft: 8,
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    minWidth: 0,
    width: '100%',
    paddingVertical: 9,
    fontSize: 14.5,
  },
  webNoOutline: {
    outlineWidth: 0,
    outlineStyle: 'none',
  } as unknown as Record<string, unknown>,
  hint: { fontSize: 12.5, lineHeight: 18 },
});
