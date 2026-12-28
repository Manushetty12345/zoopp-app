import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme';

type Props = {
  onDigit: (digit: string) => void;
  onDelete: () => void;
  /** Diameter of each key */
  keySize?: number;
  /** Optional button left of 0, for example a biometric button */
  leftSlot?: React.ReactNode;
  disabled?: boolean;
};

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

/** Custom numeric keypad, so the PIN never goes through the system keyboard. */
export default function PinKeypad({
  onDigit,
  onDelete,
  keySize = 74,
  leftSlot,
  disabled,
}: Props) {
  const keyStyle = { width: keySize, height: keySize, borderRadius: keySize / 2 };

  const Key = ({ label }: { label: string }) => (
    <Pressable
      disabled={disabled}
      onPress={() => onDigit(label)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.key, keyStyle, pressed && styles.keyPressed]}
    >
      <Text style={styles.keyText}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.pad}>
      {ROWS.map((row) => (
        <View key={row[0]} style={styles.row}>
          {row.map((d) => (
            <Key key={d} label={d} />
          ))}
        </View>
      ))}

      <View style={styles.row}>
        <View style={[keyStyle, styles.slot]}>{leftSlot}</View>
        <Key label="0" />
        <Pressable
          disabled={disabled}
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel="Delete"
          style={({ pressed }) => [styles.slot, keyStyle, pressed && styles.keyPressed]}
        >
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { gap: 14, paddingHorizontal: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  key: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  keyPressed: { backgroundColor: 'rgba(255,255,255,0.28)' },
  keyText: { fontSize: 28, fontWeight: '700', color: colors.white },
  slot: { alignItems: 'center', justifyContent: 'center' },
  deleteText: { fontSize: 14, fontWeight: '700', color: colors.lavender },
});