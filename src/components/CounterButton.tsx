import { TouchableOpacity, Text, View } from 'react-native';
import { COLORS } from '../utils/constants';
import { toArabicNumerals } from '../utils/numbers';

interface CounterButtonProps {
  sessionCount: number;
  targetReached: boolean;
  onPress: () => void;
}

export default function CounterButton({ sessionCount, targetReached, onPress }: CounterButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="w-64 h-64 rounded-full items-center justify-center self-center"
      style={{
        backgroundColor: targetReached ? COLORS.success : COLORS.primary,
        shadowColor: targetReached ? COLORS.success : COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
      }}
    >
      <Text className="text-6xl font-bold text-white">{toArabicNumerals(sessionCount)}</Text>
      <Text className="text-lg text-white/80 mt-2">اضغط للعد</Text>
    </TouchableOpacity>
  );
}
