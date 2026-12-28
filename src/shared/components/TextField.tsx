import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '../../theme';

type Props = TextInputProps & {
  label: string;
  required?: boolean;
  /** Small pill next to the label, e.g. "Food safety" */
  tag?: string;
  /** Red message under the field. Wins over hint. */
  error?: string | null;
  /** Helper text under the field */
  hint?: string | null;
  /** Make the hint green (for "looks good" messages) */
  hintSuccess?: boolean;
};

/** Purple-theme text field: white input, yellow focus ring, red error ring. */
export default function TextField({
  label,
  required,
  tag,
  error,
  hint,
  hintSuccess,
  multiline,
  onFocus,
  onBlur,
  style,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.star}> *</Text> : null}
        </Text>
        {!!tag && (
          <View style={styles.tag}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        )}
      </View>

      <TextInput
        {...rest}
        multiline={multiline}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.primary}
        accessibilityLabel={label}
        style={[
          styles.input,
          multiline && styles.multiline,
          focused && styles.focused,
          !!error && styles.errorRing,
          style,
        ]}
      />

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={[styles.hint, hintSuccess && styles.hintSuccess]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 20 },
  labelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '700', color: colors.white },
  star: { color: colors.accentYellow },
  tag: {
    marginLeft: 8,
    borderRadius: 8,
    paddingVertical: 2,
    paddingHorizontal: 8,
    backgroundColor: colors.accentYellow,
  },
  tagText: { fontSize: 10.5, fontWeight: '800', color: colors.primaryDeep },

  input: {
    height: 54,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '600',
    color: colors.primaryDeep,
  },
  multiline: {
    height: undefined,
    minHeight: 100,
    paddingTop: 14,
    paddingBottom: 14,
    textAlignVertical: 'top',
  },
  focused: { borderColor: colors.accentYellow },
  errorRing: { borderColor: colors.danger },

  hint: { fontSize: 12.5, lineHeight: 18, color: colors.lavender, marginTop: 8 },
  hintSuccess: { color: '#7EE2B1', fontWeight: '600' },
  error: { fontSize: 12.5, lineHeight: 18, fontWeight: '600', color: '#FFB3AD', marginTop: 8 },
});