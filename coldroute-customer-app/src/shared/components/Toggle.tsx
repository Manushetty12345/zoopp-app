import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../../theme';

/** Visual switch. Put it inside a Pressable that handles the tap and accessibility. */
export default function Toggle({ on }: { on: boolean }) {
  return (
    <View style={[styles.track, on && styles.trackOn]}>
      <View style={[styles.knob, on && styles.knobOn]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 52,
    height: 30,
    borderRadius: 15,
    padding: 3,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  trackOn: { backgroundColor: colors.accentYellow, justifyContent: 'flex-end' },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white },
  knobOn: { backgroundColor: colors.primaryDeep },
});