import { Text, View } from 'react-native';
import { styles } from '../styles';

type SummaryCardProps = {
  taskCount: number;
  activeCount: number;
  completedCount: number;
  overdueCount: number;
};

export function SummaryCard({
  taskCount,
  activeCount,
  completedCount,
  overdueCount,
}: SummaryCardProps) {
  const progress = taskCount ? Math.round((completedCount / taskCount) * 100) : 0;
  const overdueMessage = overdueCount ? `${overdueCount} overdue` : 'All on track';

  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryTop}>
        <View>
          <Text style={styles.summaryEyebrow}>TODAY&apos;S FOCUS</Text>
          <Text style={styles.summaryTitle}>{activeCount} things to do</Text>
        </View>
        <View style={styles.progressBadge}>
          <Text style={styles.progressText}>{progress}%</Text>
        </View>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
      <View style={styles.summaryFooter}>
        <Text style={styles.summaryHint}>{completedCount} completed</Text>
        <Text style={styles.overdueHint}>{overdueMessage}</Text>
      </View>
    </View>
  );
}
