/**
 * booking/components/BookingStepper.tsx
 * 4-step progress stepper: Route -> Cargo SLA -> Statutory -> Quote
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const C = {
  ink: '#1F0A2E',
  muted: '#7A6A88',
  white: '#FFFFFF',
  border: '#E8DDF0',
  teal: '#0C827D',
  green: '#10B981',
};

export type StepState = 'pending' | 'active' | 'done';

type Props = {
  currentStep: number;
  steps?: string[];
};

export default function BookingStepper({
  currentStep,
  steps = ['Route', 'Cargo SLA', 'Statutory', 'Quote'],
}: Props) {
  return (
    <View style={ss.stepHeader}>
      {steps.map((label, i) => {
        const num = i + 1;
        const state: StepState =
          num < currentStep ? 'done' : num === currentStep ? 'active' : 'pending';

        const bgColor =
          state === 'active' ? C.teal : state === 'done' ? C.green : '#EEF2F3';
        const textColor =
          state === 'active' || state === 'done' ? C.white : C.muted;
        const labelColor =
          state === 'active' ? C.teal : state === 'done' ? C.green : C.muted;

        return (
          <React.Fragment key={label}>
            <View style={ss.stepDot}>
              <View style={[ss.stepNum, { backgroundColor: bgColor }]}>
                <Text style={[ss.stepNumText, { color: textColor }]}>
                  {state === 'done' ? '✓' : num}
                </Text>
              </View>
              <Text style={[ss.stepLabel, { color: labelColor }]}>{label}</Text>
            </View>
            {i < steps.length - 1 && <Text style={ss.stepSep}>›</Text>}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const ss = StyleSheet.create({
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 10,
    marginBottom: 14,
  },
  stepDot: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { fontSize: 10, fontWeight: '800' },
  stepLabel: { fontSize: 10, fontWeight: '700' },
  stepSep: { color: '#CBD5E1', fontSize: 16 },
});
