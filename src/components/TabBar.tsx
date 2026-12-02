import { Pressable, Text, View } from 'react-native';
import { styles } from '../styles';
import type { Tab } from '../types';

type TabBarProps = {
  tab: Tab;
  taskCount: number;
  ideaCount: number;
  onChange: (tab: Tab) => void;
};

export function TabBar({ tab, taskCount, ideaCount, onChange }: TabBarProps) {
  return (
    <View style={styles.tabRow}>
      {(['Tasks', 'Ideas'] as Tab[]).map((item) => (
        <Pressable
          key={item}
          onPress={() => onChange(item)}
          style={[styles.tab, tab === item && styles.activeTab]}
        >
          <Text style={[styles.tabText, tab === item && styles.activeTabText]}>{item}</Text>
          <Text style={[styles.tabCount, tab === item && styles.activeTabText]}>
            {item === 'Tasks' ? taskCount : ideaCount}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
