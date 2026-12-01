import { Pressable, Text, TextInput, View } from 'react-native';
import { categoryColors } from '../constants';
import type { Task } from '../types';
import { styles } from '../styles';

type TaskCardProps = {
  task: Task;
  isEditing: boolean;
  editDraft: string;
  onEditDraftChange: (value: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onToggle: () => void;
  onStartEditing: () => void;
  onDelete: () => void;
};

export function TaskCard({
  task,
  isEditing,
  editDraft,
  onEditDraftChange,
  onSaveEdit,
  onCancelEdit,
  onToggle,
  onStartEditing,
  onDelete,
}: TaskCardProps) {
  return (
    <View style={[styles.taskCard, isEditing && styles.editingTaskCard]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        accessibilityLabel={`${task.completed ? 'Mark incomplete' : 'Complete'} ${task.title}`}
        onPress={onToggle}
        style={[styles.checkbox, task.completed && styles.checkedBox]}
      >
        {task.completed && <Text style={styles.checkmark}>✓</Text>}
      </Pressable>
      <View style={styles.taskBody}>
        {isEditing ? (
          <TextInput
            autoFocus
            value={editDraft}
            onChangeText={onEditDraftChange}
            onSubmitEditing={onSaveEdit}
            placeholder="Task name"
            placeholderTextColor="#A6A39C"
            style={styles.editInput}
            returnKeyType="done"
            accessibilityLabel="Edit task name"
          />
        ) : (
          <>
            <Text style={[styles.taskTitle, task.completed && styles.completedTitle]}>
              {task.title}
            </Text>
            <View style={styles.taskMeta}>
              <View
                style={[
                  styles.categoryTag,
                  { backgroundColor: categoryColors[task.category].bg },
                ]}
              >
                <Text
                  style={[
                    styles.categoryTagText,
                    { color: categoryColors[task.category].text },
                  ]}
                >
                  {task.category}
                </Text>
              </View>
              <Text style={styles.metaDot}>·</Text>
              <Text
                style={[
                  styles.dueText,
                  task.overdue && !task.completed && styles.overdueText,
                  task.completed && styles.completedTitle,
                ]}
              >
                {task.completed ? 'Completed' : task.due}
              </Text>
            </View>
          </>
        )}
      </View>
      <View style={styles.taskSide}>
        {isEditing ? (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={onSaveEdit}
              disabled={!editDraft.trim()}
              style={[styles.editAction, !editDraft.trim() && styles.disabledEditAction]}
            >
              <Text style={styles.saveActionText}>Save</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel editing task"
              onPress={onCancelEdit}
              style={styles.editAction}
            >
              <Text style={styles.cancelActionText}>Cancel</Text>
            </Pressable>
          </>
        ) : (
          <>
            <View
              style={[
                styles.priorityDot,
                task.priority === 'High' && styles.highPriority,
                task.priority === 'Medium' && styles.mediumPriority,
                task.priority === 'Low' && styles.lowPriority,
              ]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Edit ${task.title}`}
              onPress={onStartEditing}
              hitSlop={8}
              style={styles.editButton}
            >
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete ${task.title}`}
              onPress={onDelete}
              hitSlop={8}
            >
              <Text style={styles.deleteButton}>×</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}
