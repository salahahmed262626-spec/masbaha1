import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { toArabicNumerals } from '../utils/numbers';
import { COLORS } from '../utils/constants';
import type { StatsData } from '../types';

interface StatsModalProps {
  visible: boolean;
  stats: StatsData;
  onClose: () => void;
}

export default function StatsModal({ visible, stats, onClose }: StatsModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-center items-center" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
        <View className="rounded-3xl p-6 w-4/5" style={{ backgroundColor: COLORS.card }}>
          <Text className="text-white text-2xl font-bold text-center mb-6" style={{ color: COLORS.textPrimary }}>
            الإحصائيات
          </Text>

          <StatRow label="هذه الجلسة" value={toArabicNumerals(stats.session)} />
          <StatRow label="اليوم" value={toArabicNumerals(stats.today)} />
          <StatRow label="الكلي" value={toArabicNumerals(stats.total)} />

          <TouchableOpacity
            onPress={onClose}
            className="mt-6 py-3 rounded-xl items-center"
            style={{ backgroundColor: COLORS.primary }}
          >
            <Text className="text-white text-lg font-bold">إغلاق</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between py-3 border-b" style={{ borderColor: COLORS.border }}>
      <Text className="text-lg" style={{ color: COLORS.textSecondary }}>{label}</Text>
      <Text className="text-lg font-bold" style={{ color: COLORS.textPrimary }}>{value}</Text>
    </View>
  );
}
