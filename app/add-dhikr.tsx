import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { useState, useEffect } from 'react';
import { useApp } from '../src/context/AppContext';
import { COLORS } from '../src/utils/constants';
import { UNLIMITED_THRESHOLD } from '../src/utils/constants';
import * as db from '../src/database/db';
import { logger } from '../src/utils/logger';

export default function AddDhikrScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useApp();
  const isEdit = !!id;

  const [text, setText] = useState('');
  const [targetCount, setTargetCount] = useState('');
  const [dailyTarget, setDailyTarget] = useState('');

  useEffect(() => {
    if (isEdit) {
      const dhikr = state.dhikrs.find((d) => d.id === Number(id));
      if (dhikr) {
        setText(dhikr.text);
        setTargetCount(dhikr.target_count != null ? String(dhikr.target_count) : '');
        setDailyTarget(dhikr.daily_target != null ? String(dhikr.daily_target) : '');
      }
    }
  }, [id, isEdit, state.dhikrs]);

  const parseTarget = (val: string): number | null => {
    const n = parseInt(val, 10);
    if (isNaN(n) || n < UNLIMITED_THRESHOLD) return null;
    return n;
  };

  const handleSave = async () => {
    if (!text.trim()) {
      Alert.alert('خطأ', 'نص الذكر مطلوب');
      return;
    }
    try {
      const t = parseTarget(targetCount);
      const d = parseTarget(dailyTarget);
      if (isEdit) {
        await db.updateDhikr(Number(id), text.trim(), t, d);
        const updated = await db.getDhikrById(Number(id));
        if (updated) dispatch({ type: 'UPDATE_DHIKR', payload: updated });
      } else {
        const newDhikr = await db.addDhikr(text.trim(), 0, t, d);
        dispatch({ type: 'ADD_DHIKR', payload: newDhikr });
      }
      router.back();
    } catch (err) {
      logger.error('Failed to save dhikr', err);
      Alert.alert('خطأ', 'فشل في حفظ الذكر');
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: COLORS.background }}>
      <Stack.Screen options={{ headerShown: true, headerTitle: isEdit ? 'تعديل ذكر' : 'إضافة ذكر جديد', headerStyle: { backgroundColor: COLORS.background }, headerTintColor: COLORS.textPrimary }} />
      <ScrollView className="flex-1 px-4 pt-6">
        <Text className="text-base mb-2" style={{ color: COLORS.textSecondary }}>نص الذكر *</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="مثال: سبحان الله وبحمده"
          placeholderTextColor={COLORS.textSecondary}
          className="rounded-xl p-4 text-white text-lg mb-4"
          style={{ backgroundColor: COLORS.card, color: COLORS.textPrimary, textAlign: 'right' }}
        />

        <Text className="text-base mb-2" style={{ color: COLORS.textSecondary }}>الهدف الكلي (اختياري)</Text>
        <TextInput
          value={targetCount}
          onChangeText={setTargetCount}
          placeholder="أقل من ٣ = غير محدود"
          placeholderTextColor={COLORS.textSecondary}
          keyboardType="number-pad"
          className="rounded-xl p-4 text-white text-lg mb-4"
          style={{ backgroundColor: COLORS.card, color: COLORS.textPrimary, textAlign: 'right' }}
        />

        <Text className="text-base mb-2" style={{ color: COLORS.textSecondary }}>الهدف اليومي (اختياري)</Text>
        <TextInput
          value={dailyTarget}
          onChangeText={setDailyTarget}
          placeholder="أقل من ٣ = غير محدود"
          placeholderTextColor={COLORS.textSecondary}
          keyboardType="number-pad"
          className="rounded-xl p-4 text-white text-lg mb-6"
          style={{ backgroundColor: COLORS.card, color: COLORS.textPrimary, textAlign: 'right' }}
        />

        <TouchableOpacity
          onPress={handleSave}
          className="py-4 rounded-xl items-center"
          style={{ backgroundColor: COLORS.primary }}
        >
          <Text className="text-white text-lg font-bold">{isEdit ? 'تحديث' : 'إضافة'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
