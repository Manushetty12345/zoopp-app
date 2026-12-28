import React from 'react';
import Svg, { Circle, G, Line, Path, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { colors } from '../../../theme';

// All illustrations share a 320 x 260 canvas and scale to the width you pass.
const H = 0.8125;

type Props = { width: number };

/* 1. Reefer truck on a route from A1 to B1 */
export function TruckIllustration({ width }: Props) {
  return (
    <Svg width={width} height={width * H} viewBox="0 0 320 260">
      {/* Route A1 -> B1 */}
      <Path
        d="M72 78 Q160 6 248 78"
        stroke="#FFFFFF"
        strokeWidth={3}
        strokeDasharray="2 9"
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={72} cy={78} r={17} fill={colors.accentYellow} />
      <SvgText x={72} y={83} fontSize={13} fontWeight="800" fill={colors.primaryDeep} textAnchor="middle">
        A1
      </SvgText>
      <Circle cx={248} cy={78} r={17} fill={colors.accent} />
      <SvgText x={248} y={83} fontSize={13} fontWeight="800" fill={colors.primaryDeep} textAnchor="middle">
        B1
      </SvgText>

      {/* Road */}
      <Rect x={10} y={216} width={300} height={5} rx={2.5} fill="#FFFFFF" fillOpacity={0.35} />

      {/* Speed lines */}
      <Rect x={12} y={120} width={36} height={8} rx={4} fill={colors.accentYellow} />
      <Rect x={2} y={140} width={46} height={8} rx={4} fill={colors.accent} />
      <Rect x={18} y={160} width={30} height={8} rx={4} fill={colors.accentYellow} />

      {/* Trailer */}
      <Rect x={58} y={106} width={150} height={92} rx={12} fill="#FFFFFF" />
      <G stroke={colors.cold} strokeWidth={4.5} strokeLinecap="round">
        <Line x1={111} y1={152} x2={155} y2={152} />
        <Line x1={122} y1={133} x2={144} y2={171} />
        <Line x1={144} y1={133} x2={122} y2={171} />
      </G>

      {/* Cab */}
      <Path
        d="M214 130 H246 Q256 130 262 139 L280 164 Q284 170 284 178 V198 H214 Z"
        fill="#FFFFFF"
      />
      <Path d="M226 138 H243 Q249 138 253 145 L262 160 H226 Z" fill={colors.primary} />

      {/* Wheels */}
      <Circle cx={96} cy={198} r={18} fill={colors.primaryDeep} />
      <Circle cx={96} cy={198} r={7} fill="#FFFFFF" />
      <Circle cx={248} cy={198} r={18} fill={colors.primaryDeep} />
      <Circle cx={248} cy={198} r={7} fill="#FFFFFF" />
    </Svg>
  );
}

/* 2. Live temperature card */
export function TemperatureIllustration({ width }: Props) {
  return (
    <Svg width={width} height={width * H} viewBox="0 0 320 260">
      <Rect x={28} y={34} width={264} height={192} rx={26} fill="#FFFFFF" />

      <SvgText x={50} y={66} fontSize={13} fontWeight="600" fill={colors.textMuted}>
        Frozen compartment
      </SvgText>
      <Rect x={206} y={48} width={68} height={26} rx={13} fill={colors.success} />
      <SvgText x={240} y={65} fontSize={12} fontWeight="800" fill="#FFFFFF" textAnchor="middle">
        In range
      </SvgText>

      <SvgText x={50} y={114} fontSize={40} fontWeight="800" fill={colors.text}>
        {'\u2212'}18.2{'\u00B0'}C
      </SvgText>

      {/* Safe band + live line */}
      <Rect x={50} y={134} width={220} height={56} rx={12} fill="#E3ECFF" />
      <Polyline
        points="50,170 78,160 106,168 134,156 162,166 190,158 218,164 246,154 270,160"
        stroke={colors.cold}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Circle cx={270} cy={160} r={14} fill={colors.cold} fillOpacity={0.2} />
      <Circle cx={270} cy={160} r={6} fill={colors.cold} />

      <SvgText x={50} y={216} fontSize={12} fontWeight="600" fill={colors.textMuted}>
        Setpoint {'\u2212'}18{'\u00B0'}C
      </SvgText>

      {/* Floating alert chip */}
      <Rect x={170} y={208} width={128} height={36} rx={18} fill={colors.accentYellow} />
      <SvgText x={234} y={231} fontSize={13} fontWeight="800" fill={colors.primaryDeep} textAnchor="middle">
        Instant alerts
      </SvgText>
    </Svg>
  );
}

/* 3. Delivery OTP + handover proof */
export function ProofIllustration({ width }: Props) {
  const digits = ['4', '8', '2', '7'];
  return (
    <Svg width={width} height={width * H} viewBox="0 0 320 260">
      <Rect x={28} y={46} width={264} height={180} rx={26} fill="#FFFFFF" />

      <SvgText x={52} y={84} fontSize={13} fontWeight="700" fill={colors.textMuted}>
        Delivery OTP
      </SvgText>

      {digits.map((d, i) => (
        <G key={i}>
          <Rect
            x={52 + i * 56}
            y={98}
            width={46}
            height={56}
            rx={12}
            fill={colors.primaryLight}
            stroke={colors.primary}
            strokeWidth={2}
          />
          <SvgText
            x={52 + i * 56 + 23}
            y={136}
            fontSize={26}
            fontWeight="800"
            fill={colors.primary}
            textAnchor="middle"
          >
            {d}
          </SvgText>
        </G>
      ))}

      {/* Handover temp pill strip */}
      <Rect x={52} y={166} width={216} height={38} rx={12} fill="#F0F4FC" />
      <SvgText x={170} y={190} fontSize={13} fontWeight="600" fill={colors.textMuted} textAnchor="end">
        Handover Temp:
      </SvgText>
      <SvgText x={178} y={190} fontSize={14} fontWeight="800" fill={colors.cold} textAnchor="start">
        {'\u2212'}18.0{'\u00B0'}C
      </SvgText>

      {/* Check badge */}
      <Circle cx={272} cy={50} r={28} fill={colors.success} stroke={colors.accentYellow} strokeWidth={5} />
      <Path
        d="M260 50 L269 59 L285 39"
        stroke="#FFFFFF"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}