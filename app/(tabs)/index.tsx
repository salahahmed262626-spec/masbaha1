import { View, FlatList, TouchableOpacity, Text, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import DhikrCard from '../../src/components/DhikrCard';
import { useApp } from '../../src/context/AppContext';
import { COLORS } from '../../src/utils/constants';
import * as db from '../../src/database/db';
import { logger } from '../../src/utils/logger';

export default function HomeScreen() {
  const router = useRouter();
  const { state, dispatch } = useApp();

  const handleDelete = useCallback((id: number, text: string) => {
    Alert.alert('حذف الذكر', `هل أنت متأكد من حذف "${text}"؟`, [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          try {
            await db.deleteDhikr(id);
            dispatch({ type: 'DELETE_DHIKR', payload: id });
            logger.info('Dhikr deleted from home', { id });
          } catch (err) {
            logger.error('Failed to delete dhikr', err);
          }
        },
      },
    ]);
  }, [dispatch]);

  return (
    <View className="flex-1" style={{ backgroundColor: COLORS.background }}>
      <View className="pt-14 pb-4 px-4">
        <Text className="text-white text-3xl font-bold text-right" style={{ color: COLORS.textPrimary }}>
          الأذكار
        </Text>
      </View>

      <FlatList
        data={state.dhikrs}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        renderItem={({ item }) => (
          <DhikrCard
            dhikr={item}
            sessionCount={state.currentSessions[item.id] ?? 0}
            onPress={() => router.push(`/counter/${item.id}`)}
            onLongPress={() => {
              Alert.alert('خيارات', `ماذا تريد أن تفعل مع "${item.text}"؟`, [
                { text: 'تعديل', onPress: () => router.push(`/add-dhikr?id=${item.id}`) },
                { text: 'حذف', style: 'destructive', onPress: () => handleDelete(item.id, item.text) },
                { text: 'إلغاء', style: 'cancel' },
              ]);
            }}
          />
        )}
        ListEmptyComponent={
          <View className="flex-1 justify-center items-center mt-20">
            <Text className="text-lg" style={{ color: COLORS.textSecondary }}>
              لا توجد أذكار بعد
            </Text>
            <Text className="text-sm mt-2" style={{ color: COLORS.textSecondary }}>
              اضغط + لإضافة ذكر جديد
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        onPress={() => router.push('/add-dhikr')}
        className="absolute bottom-24 left-6 w-14 h-14 rounded-full items-center justify-center"
        style={{ backgroundColor: COLORS.primary, elevation: 6, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.5, shadowRadius: 8 }}
      >
        <Text className="text-white text-3xl">+</Text>
      </TouchableOpacity>
    </View>
  );
}
