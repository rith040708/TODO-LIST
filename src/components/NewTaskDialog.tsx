import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CalendarPicker } from './CalendarPicker';
import { categoryColors, taskCategories } from '../constants';
import type { Category } from '../types';
import { styles } from '../styles';
import { dueLabel } from '../utils/dates';

type NewTaskDialogProps = {
  visible: boolean;
  step: 1 | 2;
  draft: string;
  category: Category | null;
  dueDate: Date;
  onDraftChange: (value: string) => void;
  onCategoryChange: (category: Category) => void;
  onDueDateChange: (date: Date) => void;
  onClose: () => void;
  onContinue: () => void;
  onBack: () => void;
  onAdd: () => void;
};

export function NewTaskDialog({
  visible,
  step,
  draft,
  category,
  dueDate,
  onDraftChange,
  onCategoryChange,
  onDueDateChange,
  onClose,
  onContinue,
  onBack,
  onAdd,
}: NewTaskDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.dialogBackdrop}>
        <KeyboardAvoidingView
          style={styles.dialogKeyboardArea}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.dialogScrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.dialogCard}>
              <View style={styles.dialogHeader}>
                <View>
                  <Text style={styles.dialogEyebrow}>STEP {step} OF 2</Text>
                  <Text style={styles.dialogTitle}>
                    {step === 1 ? 'Add a task' : 'Choose a category'}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close new task dialog"
                  onPress={onClose}
                  hitSlop={8}
                  style={styles.dialogCloseButton}
                >
                  <Text style={styles.dialogCloseText}>×</Text>
                </Pressable>
              </View>
              <View style={styles.dialogProgressRow}>
                <View style={[styles.dialogProgressSegment, styles.dialogProgressActive]} />
                <View
                  style={[
                    styles.dialogProgressSegment,
                    step === 2 && styles.dialogProgressActive,
                  ]}
                />
              </View>
              {step === 1 ? (
                <>
                  <TextInput
                    value={draft}
                    onChangeText={onDraftChange}
                    placeholder="Write your task here..."
                    placeholderTextColor="#A6A39C"
                    style={styles.addInput}
                    multiline
                    textAlignVertical="top"
                    accessibilityLabel="Task details"
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Continue to choose a category"
                    onPress={onContinue}
                    disabled={!draft.trim()}
                    style={[styles.addButton, !draft.trim() && styles.disabledAddButton]}
                  >
                    <Text style={styles.addButtonText}>Continue</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <View style={styles.taskPreview}>
                    <Text style={styles.taskPreviewLabel}>Task</Text>
                    <Text style={styles.taskPreviewText}>{draft}</Text>
                  </View>
                  <Text style={styles.addCategoryLabel}>Choose a category</Text>
                  <View style={styles.addCategoryRow}>
                    {taskCategories.map((item) => (
                      <Pressable
                        key={item}
                        accessibilityRole="button"
                        accessibilityState={{ selected: category === item }}
                        accessibilityLabel={`Choose ${item} category`}
                        onPress={() => onCategoryChange(item)}
                        style={[
                          styles.addCategoryChip,
                          { backgroundColor: categoryColors[item].bg },
                          category === item && styles.selectedAddCategoryChip,
                        ]}
                      >
                        <Text
                          style={[
                            styles.addCategoryChipText,
                            { color: categoryColors[item].text },
                          ]}
                        >
                          {item}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <View style={styles.dueDateSection}>
                    <View style={styles.dueDateHeader}>
                      <Text style={styles.addCategoryLabel}>Due date</Text>
                      <Text style={styles.selectedDueDate}>{dueLabel(dueDate)}</Text>
                    </View>
                    <CalendarPicker selectedDate={dueDate} onSelect={onDueDateChange} />
                  </View>
                  <View style={styles.stepActions}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={onBack}
                      style={styles.backStepButton}
                    >
                      <Text style={styles.backStepButtonText}>Back</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Add task"
                      onPress={onAdd}
                      disabled={!category}
                      style={[
                        styles.addButton,
                        styles.stepAddButton,
                        !category && styles.disabledAddButton,
                      ]}
                    >
                      <Text style={styles.addButtonText}>Add task</Text>
                    </Pressable>
                  </View>
                </>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
