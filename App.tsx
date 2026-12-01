import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { EmptyState } from './src/components/EmptyState';
import { NewTaskDialog } from './src/components/NewTaskDialog';
import { TaskCard } from './src/components/TaskCard';
import {
  categories,
  initialIdeas,
} from './src/constants';
import type { Category, Task, TaskStatus, Tab } from './src/types';
import { styles } from './src/styles';
import { dateKey, dueLabel } from './src/utils/dates';
import { loadTasks as loadStoredTasks, saveTasks } from './src/utils/taskStorage';

export default function App() {
  const [tab, setTab] = useState<Tab>('Tasks');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskStorageStatus, setTaskStorageStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [storageError, setStorageError] = useState<string | null>(null);
  const [taskLoadAttempt, setTaskLoadAttempt] = useState(0);
  const [ideas, setIdeas] = useState(initialIdeas);
  const [category, setCategory] = useState<'All' | Category>('All');
  const [newTaskCategory, setNewTaskCategory] = useState<Category | null>(null);
  const [newTaskDueDate, setNewTaskDueDate] = useState(() => new Date());
  const [taskAddStep, setTaskAddStep] = useState<1 | 2>(1);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('All');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  useEffect(() => {
    let isCurrent = true;

    async function loadTasks() {
      setTaskStorageStatus('loading');
      setStorageError(null);

      try {
        const storedTasks = await loadStoredTasks();

        if (!isCurrent) return;
        setTasks(storedTasks);
        setTaskStorageStatus('ready');
      } catch (error) {
        console.error('Unable to load saved tasks from local storage.', error);
        if (!isCurrent) return;
        setStorageError('Your saved tasks could not be loaded. Existing data was not overwritten.');
        setTaskStorageStatus('error');
      }
    }

    void loadTasks();
    return () => {
      isCurrent = false;
    };
  }, [taskLoadAttempt]);

  useEffect(() => {
    if (taskStorageStatus !== 'ready') return;

    let isCurrent = true;
    saveTasks(tasks)
      .then(() => {
        if (isCurrent) setStorageError(null);
      })
      .catch((error: unknown) => {
        console.error('Unable to save tasks to local storage.', error);
        if (isCurrent) setStorageError('Task changes could not be saved on this device.');
      });

    return () => {
      isCurrent = false;
    };
  }, [tasks, taskStorageStatus]);

  const matchingTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const matchesCategory = category === 'All' || task.category === category;
        const matchesQuery = task.title.toLowerCase().includes(query.toLowerCase());
        return matchesCategory && matchesQuery;
      }),
    [category, query, tasks],
  );

  const activeTasks = matchingTasks.filter((task) => !task.completed);
  const completedTasks = matchingTasks.filter((task) => task.completed);
  const statusCounts = {
    All: activeTasks.length,
    Active: activeTasks.length,
    Completed: completedTasks.length,
  };
  const visibleTasks = matchingTasks.filter((task) => {
    if (taskStatus === 'Completed') return task.completed;
    return !task.completed;
  });

  const visibleIdeas = useMemo(
    () => ideas.filter((idea) => idea.title.toLowerCase().includes(query.toLowerCase())),
    [ideas, query],
  );

  const completedCount = tasks.filter((task) => task.completed).length;
  const overdueCount = tasks.filter((task) => task.overdue && !task.completed).length;
  const overdueMessage = overdueCount ? `${overdueCount} overdue` : 'All on track';

  function addItem() {
    const title = draft.trim();
    if (!title) return;

    if (tab === 'Tasks') {
      if (taskAddStep !== 2 || !newTaskCategory) return;

      const newTask: Task = {
        id: Date.now(),
        title,
        category: newTaskCategory,
        priority: 'Medium',
        due: dueLabel(newTaskDueDate),
        dueDate: dateKey(newTaskDueDate),
        completed: false,
        overdue: dateKey(newTaskDueDate) < dateKey(new Date()),
      };
      setTasks((current) => [newTask, ...current]);
      setTaskAddStep(1);
      setNewTaskCategory(null);
      setNewTaskDueDate(new Date());
      setIsTaskDialogOpen(false);
    } else {
      setIdeas((current) => [{ id: Date.now(), title }, ...current]);
    }

    setDraft('');
  }

  async function retryTaskSave() {
    try {
      await saveTasks(tasks);
      setStorageError(null);
    } catch (error) {
      console.error('Unable to save tasks to local storage.', error);
      setStorageError('Task changes could not be saved on this device.');
    }
  }

  function continueToCategory() {
    if (!draft.trim()) return;
    setTaskAddStep(2);
  }

  function returnToTaskDetails() {
    setTaskAddStep(1);
  }

  function openTaskDialog() {
    setDraft('');
    setTaskAddStep(1);
    setNewTaskCategory(null);
    setNewTaskDueDate(new Date());
    setIsTaskDialogOpen(true);
  }

  function closeTaskDialog() {
    setIsTaskDialogOpen(false);
    setDraft('');
    setTaskAddStep(1);
    setNewTaskCategory(null);
    setNewTaskDueDate(new Date());
  }

  function toggleTask(id: number) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task,
      ),
    );
  }

  function startEditing(task: Task) {
    setEditingTaskId(task.id);
    setEditDraft(task.title);
  }

  function saveTaskEdit() {
    const title = editDraft.trim();
    if (!title || editingTaskId === null) return;

    setTasks((current) =>
      current.map((task) => (task.id === editingTaskId ? { ...task, title } : task)),
    );
    setEditingTaskId(null);
    setEditDraft('');
  }

  function cancelTaskEdit() {
    setEditingTaskId(null);
    setEditDraft('');
  }

  const greeting =
    new Date().getHours() < 12
      ? 'Good morning'
      : new Date().getHours() < 18
        ? 'Good afternoon'
        : 'Good evening';

  const addComposer =
    tab === 'Tasks' ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open new task dialog"
        onPress={openTaskDialog}
        style={styles.openTaskButton}
      >
        <Text style={styles.openTaskIcon}>＋</Text>
        <Text style={styles.openTaskText}>New task</Text>
      </Pressable>
    ) : (
      <>
        <View style={[styles.addCard, isWide && styles.sidebarAddCard]}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Write your idea here..."
            placeholderTextColor="#A6A39C"
            style={styles.addInput}
            multiline
            textAlignVertical="top"
            accessibilityLabel="Idea details"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save idea"
            onPress={addItem}
            disabled={!draft.trim()}
            style={[styles.addButton, !draft.trim() && styles.disabledAddButton]}
          >
            <Text style={styles.addButtonText}>Save idea</Text>
          </Pressable>
        </View>
        <Text style={styles.footerNote}>Your ideas are kept separate from your task list.</Text>
      </>
    );

  if (taskStorageStatus === 'loading') {
    return (
      <View style={[styles.screen, styles.storageState]}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#435747" />
        <Text style={styles.storageMessage}>Loading your saved tasks...</Text>
      </View>
    );
  }

  if (taskStorageStatus === 'error') {
    return (
      <View style={[styles.screen, styles.storageState]}>
        <StatusBar style="dark" />
        <Text style={styles.storageErrorTitle}>Could not load saved tasks</Text>
        <Text style={styles.storageMessage}>{storageError}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => setTaskLoadAttempt((attempt) => attempt + 1)}
          style={styles.storageRetryButton}
        >
          <Text style={styles.storageRetryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={[styles.content, isWide && styles.wideContent]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {storageError && (
          <View style={styles.storageWarning}>
            <Text style={styles.storageWarningText}>{storageError}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void retryTaskSave()}
              style={styles.storageRetryAction}
            >
              <Text style={styles.storageRetryText}>Retry</Text>
            </Pressable>
          </View>
        )}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR SPACE</Text>
            <Text style={styles.greeting}>{greeting}.</Text>
            <Text style={styles.subtitle}>A little progress goes a long way.</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>✦</Text>
          </View>
        </View>

        <View style={[styles.dashboard, isWide && styles.wideDashboard]}>
          <View style={[styles.sidebar, isWide && styles.wideSidebar]}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryTop}>
                <View>
                  <Text style={styles.summaryEyebrow}>TODAY&apos;S FOCUS</Text>
                  <Text style={styles.summaryTitle}>
                    {tasks.filter((task) => !task.completed).length} things to do
                  </Text>
                </View>
                <View style={styles.progressBadge}>
                  <Text style={styles.progressText}>
                    {tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0}%
                  </Text>
                </View>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${tasks.length ? (completedCount / tasks.length) * 100 : 0}%` },
                  ]}
                />
              </View>
              <View style={styles.summaryFooter}>
                <Text style={styles.summaryHint}>{completedCount} completed</Text>
                <Text style={styles.overdueHint}>{overdueMessage}</Text>
              </View>
            </View>
            {isWide &&
              (tab === 'Tasks' ? (
                addComposer
              ) : (
                <View style={styles.quickAddPanel}>
                  <Text style={styles.quickAddTitle}>New idea</Text>
                  {addComposer}
                </View>
              ))}
          </View>

          <View style={styles.mainColumn}>
            <View style={styles.tabRow}>
              {(['Tasks', 'Ideas'] as Tab[]).map((item) => (
                <Pressable
                  key={item}
                  onPress={() => {
                    setTab(item);
                    cancelTaskEdit();
                  }}
                  style={[styles.tab, tab === item && styles.activeTab]}
                >
                  <Text style={[styles.tabText, tab === item && styles.activeTabText]}>{item}</Text>
                  <Text style={[styles.tabCount, tab === item && styles.activeTabText]}>
                    {item === 'Tasks' ? tasks.length : ideas.length}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={`Search ${tab.toLowerCase()}...`}
            placeholderTextColor="#A6A39C"
            style={styles.searchInput}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Text style={styles.clearSearch}>×</Text>
            </Pressable>
          )}
            </View>

            {tab === 'Tasks' && (
              <View>
                <View style={styles.statusRow}>
                  {(['All', 'Active', 'Completed'] as TaskStatus[]).map((status) => (
                    <Pressable
                      key={status}
                      accessibilityRole="button"
                      accessibilityState={{ selected: taskStatus === status }}
                      onPress={() => setTaskStatus(status)}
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
                      onPress={() => setCategory(item)}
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
            )}

            <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>
            {tab === 'Ideas'
              ? 'Saved ideas'
              : taskStatus === 'Completed'
                ? 'Completed tasks'
                : taskStatus === 'Active'
                  ? 'Tasks to do'
                  : 'Your tasks'}
          </Text>
          <Text style={styles.sectionMeta}>
            {tab === 'Tasks' ? `${visibleTasks.length} items` : `${visibleIdeas.length} notes`}
          </Text>
            </View>

            <View style={styles.list}>
          {tab === 'Tasks' ? (
            visibleTasks.length ? (
              visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  isEditing={editingTaskId === task.id}
                  editDraft={editDraft}
                  onEditDraftChange={setEditDraft}
                  onSaveEdit={saveTaskEdit}
                  onCancelEdit={cancelTaskEdit}
                  onToggle={() => toggleTask(task.id)}
                  onStartEditing={() => startEditing(task)}
                  onDelete={() =>
                    setTasks((current) => current.filter((item) => item.id !== task.id))
                  }
                />
              ))
            ) : (
              <EmptyState title="No tasks found" detail="Try another search or add a new task." />
            )
          ) : visibleIdeas.length ? (
            visibleIdeas.map((idea) => (
              <View key={idea.id} style={styles.ideaCard}>
                <View style={styles.ideaIcon}>
                  <Text style={styles.ideaIconText}>✦</Text>
                </View>
                <Text style={styles.ideaTitle}>{idea.title}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete idea: ${idea.title}`}
                  onPress={() => setIdeas((current) => current.filter((item) => item.id !== idea.id))}
                  hitSlop={8}
                >
                  <Text style={styles.deleteButton}>×</Text>
                </Pressable>
              </View>
            ))
          ) : (
            <EmptyState title="No ideas found" detail="Save a thought before it slips away." />
          )}
            </View>

            {!isWide && addComposer}
          </View>
        </View>
      </ScrollView>
      <NewTaskDialog
        visible={isTaskDialogOpen}
        step={taskAddStep}
        draft={draft}
        category={newTaskCategory}
        dueDate={newTaskDueDate}
        onDraftChange={setDraft}
        onCategoryChange={setNewTaskCategory}
        onDueDateChange={setNewTaskDueDate}
        onClose={closeTaskDialog}
        onContinue={continueToCategory}
        onBack={returnToTaskDetails}
        onAdd={addItem}
      />
    </KeyboardAvoidingView>
  );
}
