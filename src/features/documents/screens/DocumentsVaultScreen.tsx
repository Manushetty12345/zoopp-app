import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, StatusBar,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { DocumentVaultItem } from '../components';

const C = {
  ink: '#102B36', muted: '#6E848D', white: '#FFFFFF', paper: '#F4F7F8',
  border: '#E3EBED', teal: '#0C827D', tealLight: '#E5F5F4',
  green: '#10B981', greenLight: '#D1FAE5', blue: '#0284C7', blueLight: '#E0F2FE',
  amber: '#F59E0B', amberLight: '#FEF3C7',
};

export default function DocumentsVaultScreen() {
  const navigation = useNavigation<any>();

  return (
    <SafeAreaView style={ss.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <View style={ss.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={ss.backBtn} activeOpacity={0.7}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <Path d="M15 18l-6-6 6-6" stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </TouchableOpacity>
        <Text style={ss.headerTitle}>Documents Vault</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView style={ss.scroll} contentContainerStyle={ss.content} showsVerticalScrollIndicator={false}>
        <View style={[ss.noticeBox, { backgroundColor: C.greenLight }]}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#047857" strokeWidth={2} strokeLinejoin="round" />
          </Svg>
          <Text style={[ss.noticeText, { color: '#065F46' }]}>All documents are tamper-evident and digitally signed by Zoopp's document engine.</Text>
        </View>

        <Text style={ss.sectionTitle}>Trip Documents · CR-2024-MUM-00847</Text>

        <DocumentVaultItem
          icon={
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
              <Path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke={C.teal} strokeWidth={2} strokeLinejoin="round" />
              <Path d="M14 2v6h6M9 13h6M9 17h4" stroke={C.teal} strokeWidth={2} strokeLinecap="round" />
            </Svg>
          }
          title="Automated Lorry Receipt (Auto-LR)"
          subtitle="LR-2024-847 · Generated at driver dispatch"
          tag="Auto-Generated"
          tagColor="#047857"
          tagBg={C.greenLight}
          onDownload={() => {}}
        />

        <DocumentVaultItem
          icon={
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
              <Rect x={3} y={3} width={18} height={18} rx={3} stroke={C.blue} strokeWidth={2} />
              <Path d="M9 12h6M9 8h6M9 16h4" stroke={C.blue} strokeWidth={2} strokeLinecap="round" />
            </Svg>
          }
          title="E-Way Bill"
          subtitle="EWB #5314 9820 4410 · Part-B Updated"
          tag="GSTN Synced"
          tagColor={C.blue}
          tagBg={C.blueLight}
          onDownload={() => {}}
        />

        <DocumentVaultItem
          icon={
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
              <Circle cx={12} cy={12} r={10} stroke={C.amber} strokeWidth={2} />
              <Path d="M12 8v4l2 2" stroke={C.amber} strokeWidth={2} strokeLinecap="round" />
            </Svg>
          }
          title="Temperature Audit Certificate"
          subtitle="Full IoT telemetry log with min/max/MKT analysis"
          tag="Dual IoT Signed"
          tagColor="#B45309"
          tagBg={C.amberLight}
          onDownload={() => {}}
        />

        <DocumentVaultItem
          icon={
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
              <Path d="M9 12l2 2 4-4M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" stroke={C.green} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          }
          title="Digital e-POD"
          subtitle="Delivery OTP verified · Consignee signed"
          tag="e-POD Sealed"
          tagColor="#047857"
          tagBg={C.greenLight}
          onDownload={() => {}}
        />

        <View style={[ss.noticeBox, { backgroundColor: '#F0F9D4' }]}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Circle cx={12} cy={12} r={10} stroke="#4D7C0F" strokeWidth={2} />
            <Path d="M12 8v4M12 16h.01" stroke="#4D7C0F" strokeWidth={2} strokeLinecap="round" />
          </Svg>
          <Text style={[ss.noticeText, { color: '#4D7C0F' }]}>Documents are stored encrypted per DPDP Act 2023. Available for 7 years per GST mandate.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const ss = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.white },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: C.ink },
  backBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1, backgroundColor: C.paper },
  content: { padding: 16, paddingBottom: 40 },
  noticeBox: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderRadius: 12, padding: 12, marginBottom: 14 },
  noticeText: { flex: 1, fontSize: 12, lineHeight: 18 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: C.ink, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  docCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: C.white, borderWidth: 1, borderColor: C.border,
    borderRadius: 14, padding: 14, marginBottom: 10,
  },
  docIcon: { width: 44, height: 44, borderRadius: 10, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' },
  docTitle: { fontSize: 13, fontWeight: '800', color: C.ink },
  docSub: { fontSize: 11, color: C.muted, marginTop: 2 },
  pill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  pillText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  downloadBtn: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: C.tealLight, alignItems: 'center', justifyContent: 'center' },
});
