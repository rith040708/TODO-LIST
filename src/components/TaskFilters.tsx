import { Pressable, ScrollView, Text, View } from 'react-native';
import { categories } from '../constants';
import { styles } from '../styles';
import type { Category, TaskStatus } from '../types';

type TaskFiltersProps = {
  category: 'All' | Category;
  taskStatus: TaskStatus;
  statusCounts: Record<TaskStatus, number>;
  onCategoryChange: (category: 'All' | Category) => void;
  onStatusChange: (status: TaskStatus) => void;
};

export function TaskFilters({
  category,
  taskStatus,
  statusCounts,
  onCategoryChange,
  onStatusChange,
}: TaskFiltersProps) {
  return (
    <View>
      <View style={styles.statusRow}>
        {(['All', 'Active', 'Completed'] as TaskStatus[]).map((status) => (
          <Pressable
            key={status}
            accessibilityRole="button"
            accessibilityState={{ selected: taskStatus === status }}
            onPress={() => onStatusChange(status)}
            style={[
              styles.statusButton,
              taskStatus === status && styles.selectedStatusButton,
            ]}
          >
            <Text
              style={[
                styles.statusLabel,
                taskStatus === status && styles.selectedStatusLabel,
              ]}
            >
              {status === 'Active' ? 'To do' : status}
            </Text>
            <Text
              style={[
                styles.statusCount,
                taskStatus === status && styles.selectedStatusLabel,
              ]}
            >
              {statusCounts[status]}
            </Text>
          </Pressable>
        ))}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryRow}
      >
        {categories.map((item) => (
          <Pressable
            key={item}
            onPress={() => onCategoryChange(item)}
            style={[
              styles.categoryChip,
              category === item && styles.selectedCategoryChip,
            ]}
          >
            <Text
              style={[
                styles.categoryChipText,
                category === item && styles.selectedCategoryChipText,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
