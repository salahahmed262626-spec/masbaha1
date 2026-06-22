import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { COLORS } from '../../src/utils/constants';
import { useApp } from '../../src/context/AppContext';
import { cancelAllReminders } from '../../src/utils/notifications';
import { logger } from '../../src/utils/logger';
import * as Notifications from 'expo-notifications';

export default function SettingsScreen() {
  const { state } = useApp();

  const handleResetAll = () => {
    Alert.alert('إعادة تعيين الكل', 'سيتم حذف جميع الأذكار والتذكيرات. هل أنت متأكد؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف الكل',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancelAllReminders();
            logger.info('All data reset requested');
          } catch (err) {
            logger.error('Reset failed', err);
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1" style={{ backgroundColor: COLORS.background }}>
      <View className="pt-14 pb-4 px-4">
        <Text className="text-white text-3xl font-bold text-right" style={{ color: COLORS.textPrimary }}>
          الإعدادات
        </Text>
      </View>

      <View className="px-4">
        <View className="rounded-2xl p-4 mb-3" style={{ backgroundColor: COLORS.card }}>
          <Text className="text-lg mb-2" style={{ color: COLORS.textSecondary }}>إحصائيات عامة</Text>
          <View className="flex-row justify-between py-2">
            <Text style={{ color: COLORS.textPrimary }}>عدد الأذكار</Text>
            <Text style={{ color: COLORS.primary }}>{state.dhikrs.length}</Text>
          </View>
          <View className="flex-row justify-between py-2">
            <Text style={{ color: COLORS.textPrimary }}>عدد التذكيرات</Text>
            <Text style={{ color: COLORS.primary }}>{state.reminders.length}</Text>
          </View>
          <View className="flex-row justify-between py-2">
            <Text style={{ color: COLORS.textPrimary }}>المجموع الكلي</Text>
            <Text style={{ color: COLORS.primary }}>{state.grandTotal}</Text>
          </View>
        </View>

        <View className="rounded-2xl p-4 mb-3" style={{ backgroundColor: COLORS.card }}>
          <Text className="text-lg mb-2" style={{ color: COLORS.textSecondary }}>حول التطبيق</Text>
          <View className="flex-row justify-between py-2">
            <Text style={{ color: COLORS.textPrimary }}>الإصدار</Text>
            <Text style={{ color: COLORS.textSecondary }}>1.0.0</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleResetAll}
          className="rounded-2xl p-4 items-center mt-4"
          style={{ backgroundColor: COLORS.danger }}
        >
          <Text className="text-white text-lg font-bold">إعادة تعيين الكل</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
