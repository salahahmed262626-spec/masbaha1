import { View, Text, Pressable, TouchableOpacity } from 'react-native';
import type { Dhikr } from '../types';
import { formatTotal, toArabicNumerals, isUnlimited } from '../utils/numbers';
import { COLORS } from '../utils/constants';

interface DhikrCardProps {
  dhikr: Dhikr;
  sessionCount: number;
  onPress: () => void;
  onLongPress: () => void;
}

export default function DhikrCard({ dhikr, sessionCount, onPress, onLongPress }: DhikrCardProps) {
  const hasTarget = !isUnlimited(dhikr.target_count);
  const hasDaily = !isUnlimited(dhikr.daily_target);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      className="bg-card rounded-2xl p-4 mb-3 active:opacity-80"
      style={{ backgroundColor: COLORS.card }}
    >
      <View className="flex-row justify-between items-center">
        <View className="flex-1 ml-3">
          <Text className="text-white text-lg font-tajawal" style={{ color: COLORS.textPrimary }}>
            {dhikr.text}
          </Text>
          {sessionCount > 0 && (
            <Text className="text-primary text-sm mt-1" style={{ color: COLORS.primary }}>
              الجلسة الحالية: {toArabicNumerals(sessionCount)}
            </Text>
          )}
        </View>
        <View className="items-end">
          <Text className="text-white text-xl font-bold" style={{ color: COLORS.textPrimary }}>
            {formatTotal(dhikr.total_count)}
          </Text>
          <Text className="text-sm mt-1" style={{ color: COLORS.textSecondary }}>
            {hasTarget && `الهدف: ${toArabicNumerals(dhikr.target_count!)}`}
            {hasDaily && ` | يومي: ${toArabicNumerals(dhikr.daily_target!)}`}
            {!hasTarget && !hasDaily && 'بدون هدف'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
