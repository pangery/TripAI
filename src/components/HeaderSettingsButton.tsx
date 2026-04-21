import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text, TouchableOpacity } from 'react-native';

import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function HeaderSettingsButton() {
  const navigation = useNavigation<Nav>();
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('Settings')}
      className="mr-1 px-2 py-1"
      accessibilityLabel="Nastavení"
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Text className="text-xl">⚙️</Text>
    </TouchableOpacity>
  );
}
