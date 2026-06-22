import { View, Text, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useCallback, useState } from 'react';
import CounterButton from '../../src/components/CounterButton';
import StatsModal from '../../src/components/StatsModal';
import { useApp } from '../../src/context/AppContext';
import { COLORS } from '../../src/utils/constants';
import { formatTotal, toArabicNumerals, isUnlimited } from '../../src/utils/numbers';
import * as db from '../../src/database/db';
import { logger } from '../../src/utils/logger';
import type { StatsData } from '../../src/types';

export default function CounterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, dispatch } = useApp();
  const [statsVisible, setStatsVisible] = useState(false);

  const dhikrId = Number(id);
  const dhikr = state.dhikrs.find((d) => d.id === dhikrId);
  const sessionCount = state.currentSessions[dhikrId] ?? 0;

  const hasTarget = dhikr && !isUnlimited(dhikr.target_count);
  const hasDaily = dhikr && !isUnlimited(dhikr.daily_target);
  const targetReached = hasTarget && sessionCount >= (dhikr?.target_count ?? 0);

  const handleIncrement = useCallback(async () => {
    if (!dhikr) return;
    try {
      await db.incrementDhikr(dhikrId);
      const todayTotal = await db.getTodayStats();
      dispatch({ type: 'INCREMENT', payload: { id: dhikrId, todayTotal } });
    } catch (err) {
      logger.error('Increment failed', err);
    }
  }, [dhikr, dhikrId, dispatch]);

  const handleReset = useCallback(async () => {
    dispatch({ type: 'RESET_SESSION', payload: dhikrId });
  }, [dhikrId, dispatch]);

  if (!dhikr) {
    return (
      <View className="flex-1 justify-center items-center" style={{ backgroundColor: COLORS.background }}>
        <Text className="text-lg" style={{ color: COLORS.textSecondary }}>الذكر غير موجود</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4">
          <Text style={{ color: COLORS.primary }}>العودة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const stats: StatsData = {
    session: sessionCount,
    today: state.todayTotal,
    total: state.grandTotal,
  };

  return (
    <View className="flex-1" style={{ backgroundColor: COLORS.background }}>
      <Stack.Screen options={{ headerShown: true, headerTitle: '', headerStyle: { backgroundColor: COLORS.background }, headerTintColor: COLORS.textPrimary }} />

      <View className="flex-1 justify-between px-4 pt-4 pb-8">
        <View className="items-center">
          <Text className="text-2xl text-center mb-2" style={{ color: COLORS.textPrimary }}>
            {dhikr.text}
          </Text>
          <Text className="text-base" style={{ color: COLORS.textSecondary }}>
            {formatTotal(dhikr.total_count)}
          </Text>
          <View className="flex-row mt-2">
            {hasTarget && (
              <View className="mx-2 items-center">
                <Text className="text-sm" style={{ color: COLORS.textSecondary }}>الهدف</Text>
                <Text className="text-base font-bold" style={{ color: COLORS.primary }}>{toArabicNumerals(dhikr.target_count!)}</Text>
              </View>
            )}
            {hasDaily && (
              <View className="mx-2 items-center">
                <Text className="text-sm" style={{ color: COLORS.textSecondary }}>اليومي</Text>
                <Text className="text-base font-bold" style={{ color: COLORS.primary }}>{toArabicNumerals(dhikr.daily_target!)}</Text>
              </View>
            )}
          </View>
        </View>

        <CounterButton
          sessionCount={sessionCount}
          targetReached={targetReached}
          onPress={handleIncrement}
        />

        <View className="items-center">
          <TouchableOpacity
            onPress={handleReset}
            className="py-3 px-8 rounded-xl mb-3"
            style={{ backgroundColor: COLORS.card }}
          >
            <Text style={{ color: COLORS.textSecondary }}>إعادة تعيين الجلسة</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setStatsVisible(true)}
            className="py-3 px-8 rounded-xl"
            style={{ backgroundColor: COLORS.card }}
          >
            <Text style={{ color: COLORS.primary }}>عرض الإحصائيات</Text>
          </TouchableOpacity>
        </View>
      </View>

      <StatsModal visible={statsVisible} stats={stats} onClose={() => setStatsVisible(false)} />
    </View>
  );
}
