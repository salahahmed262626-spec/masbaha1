import { View, FlatList, TouchableOpacity, Text, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../src/context/AppContext';
import { COLORS } from '../../src/utils/constants';
import { toArabicNumerals } from '../../src/utils/numbers';
import * as db from '../../src/database/db';
import { cancelReminder, scheduleReminder } from '../../src/utils/notifications';
import { logger } from '../../src/utils/logger';

export default function RemindersScreen() {
  const router = useRouter();
  const { state, dispatch } = useApp();

  const handleToggle = useCallback(async (id: number, dhikrId: number, isActive: boolean) => {
    try {
      await db.toggleReminder(id, isActive);
      dispatch({ type: 'TOGGLE_REMINDER', payload: { id, is_active: isActive } });
      const dhikr = state.dhikrs.find((d) => d.id === dhikrId);
      if (isActive && dhikr) {
        const reminder = state.reminders.find((r) => r.id === id);
        if (reminder) {
          await scheduleReminder(id, dhikr.text, reminder.hour, reminder.minute);
        }
      } else {
        await cancelReminder(id);
      }
    } catch (err) {
      logger.error('Failed to toggle reminder', err);
    }
  }, [state.dhikrs, state.reminders, dispatch]);

  const handleDelete = useCallback((id: number) => {
    Alert.alert('حذف التذكير', 'هل أنت متأكد؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          try {
            await db.deleteReminder(id);
            await cancelReminder(id);
            dispatch({ type: 'DELETE_REMINDER', payload: id });
          } catch (err) {
            logger.error('Failed to delete reminder', err);
          }
        },
      },
    ]);
  }, [dispatch]);

  const formatTime = (hour: number, minute: number) => {
    const period = hour >= 12 ? 'مساءً' : 'صباحاً';
    const h = hour % 12 || 12;
    return `${toArabicNumerals(h)}:${toArabicNumerals(minute).padStart(2, '0')} ${period}`;
  };

  return (
    <View className="flex-1" style={{ backgroundColor: COLORS.background }}>
      <View className="pt-14 pb-4 px-4">
        <Text className="text-white text-3xl font-bold text-right" style={{ color: COLORS.textPrimary }}>
          التذكيرات
        </Text>
      </View>

      <FlatList
        data={state.reminders}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        renderItem={({ item }) => {
          const dhikr = state.dhikrs.find((d) => d.id === item.dhikr_id);
          return (
            <View className="rounded-2xl p-4 mb-3 flex-row items-center justify-between" style={{ backgroundColor: COLORS.card }}>
              <View className="flex-1 ml-3">
                <Text className="text-white text-lg" style={{ color: COLORS.textPrimary }}>
                  {dhikr?.text ?? 'ذكر محذوف'}
                </Text>
                <Text className="text-sm mt-1" style={{ color: COLORS.textSecondary }}>
                  {formatTime(item.hour, item.minute)}
                </Text>
              </View>
              <Switch
                value={item.is_active}
                onValueChange={(v) => handleToggle(item.id, item.dhikr_id, v)}
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={item.is_active ? COLORS.textPrimary : COLORS.textSecondary}
              />
              <TouchableOpacity onPress={() => handleDelete(item.id)} className="mr-3">
                <Ionicons name="trash-outline" size={22} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={
          <View className="flex-1 justify-center items-center mt-20">
            <Text className="text-lg" style={{ color: COLORS.textSecondary }}>
              لا توجد تذكيرات
            </Text>
            <Text className="text-sm mt-2" style={{ color: COLORS.textSecondary }}>
              أضف تذكيراً للذكر المفضل لديك
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        onPress={() => router.push('/add-reminder')}
        className="absolute bottom-24 left-6 w-14 h-14 rounded-full items-center justify-center"
        style={{ backgroundColor: COLORS.primary, elevation: 6, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.5, shadowRadius: 8 }}
      >
        <Text className="text-white text-3xl">+</Text>
      </TouchableOpacity>
    </View>
  );
}
