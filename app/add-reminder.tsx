import { View, Text, TouchableOpacity, Platform, Alert } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useState } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useApp } from '../src/context/AppContext';
import { COLORS } from '../src/utils/constants';
import { toArabicNumerals } from '../src/utils/numbers';
import * as db from '../src/database/db';
import { scheduleReminder } from '../src/utils/notifications';
import { logger } from '../src/utils/logger';

export default function AddReminderScreen() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const [selectedDhikrId, setSelectedDhikrId] = useState<number | null>(null);
  const [time, setTime] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  const handleTimeChange = (_: any, selected?: Date) => {
    if (Platform.OS === 'android') setShowPicker(false);
    if (selected) setTime(selected);
  };

  const handleSave = async () => {
    if (selectedDhikrId == null) {
      Alert.alert('خطأ', 'الرجاء اختيار ذكر');
      return;
    }
    try {
      const hour = time.getHours();
      const minute = time.getMinutes();
      const reminder = await db.addReminder(selectedDhikrId, hour, minute);
      dispatch({ type: 'ADD_REMINDER', payload: reminder });
      const dhikr = state.dhikrs.find((d) => d.id === selectedDhikrId);
      if (dhikr) {
        await scheduleReminder(reminder.id, dhikr.text, hour, minute);
      }
      router.back();
    } catch (err) {
      logger.error('Failed to add reminder', err);
      Alert.alert('خطأ', 'فشل في إضافة التذكير');
    }
  };

  const formatTime = (date: Date) => {
    const h = date.getHours();
    const m = date.getMinutes();
    const period = h >= 12 ? 'مساءً' : 'صباحاً';
    const hour = h % 12 || 12;
    return `${toArabicNumerals(hour)}:${toArabicNumerals(m).padStart(2, '0')} ${period}`;
  };

  return (
    <View className="flex-1" style={{ backgroundColor: COLORS.background }}>
      <Stack.Screen options={{ headerShown: true, headerTitle: 'إضافة تذكير', headerStyle: { backgroundColor: COLORS.background }, headerTintColor: COLORS.textPrimary }} />
      <View className="flex-1 px-4 pt-6">
        <Text className="text-base mb-2" style={{ color: COLORS.textSecondary }}>اختر الذكر</Text>
        <View className="rounded-xl mb-4 overflow-hidden" style={{ backgroundColor: COLORS.card }}>
          {state.dhikrs.map((d) => (
            <TouchableOpacity
              key={d.id}
              onPress={() => setSelectedDhikrId(d.id)}
              className="p-4 border-b"
              style={{ borderColor: COLORS.border, backgroundColor: selectedDhikrId === d.id ? COLORS.primary + '20' : undefined }}
            >
              <Text className="text-white text-lg" style={{ color: COLORS.textPrimary }}>{d.text}</Text>
            </TouchableOpacity>
          ))}
          {state.dhikrs.length === 0 && (
            <Text className="p-4 text-center" style={{ color: COLORS.textSecondary }}>
              لا توجد أذكار. أضف ذكراً أولاً.
            </Text>
          )}
        </View>

        <Text className="text-base mb-2" style={{ color: COLORS.textSecondary }}>الوقت</Text>
        <TouchableOpacity
          onPress={() => setShowPicker(true)}
          className="rounded-xl p-4 mb-6 items-center"
          style={{ backgroundColor: COLORS.card }}
        >
          <Text className="text-white text-2xl" style={{ color: COLORS.textPrimary }}>{formatTime(time)}</Text>
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            value={time}
            mode="time"
            is24Hour={false}
            onChange={handleTimeChange}
            themeVariant="dark"
          />
        )}

        <TouchableOpacity
          onPress={handleSave}
          className="py-4 rounded-xl items-center"
          style={{ backgroundColor: COLORS.primary }}
        >
          <Text className="text-white text-lg font-bold">حفظ التذكير</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
