import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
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
import { AppHeader } from './src/components/AppHeader';
import { EmptyState } from './src/components/EmptyState';
import { NewTaskDialog } from './src/components/NewTaskDialog';
import { SearchBox } from './src/components/SearchBox';
import { SummaryCard } from './src/components/SummaryCard';
import { TabBar } from './src/components/TabBar';
import { TaskCard } from './src/components/TaskCard';
import { TaskFilters } from './src/components/TaskFilters';
import {
  initialIdeas,
} from './src/constants';
import { useTaskStorage } from './src/hooks/useTaskStorage';
import type { Category, Task, TaskStatus, Tab } from './src/types';
import { styles } from './src/styles';
import { dateKey, dueLabel } from './src/utils/dates';

// 1. App state
export default function App() {
  const [tab, setTab] = useState<Tab>('Tasks');
  const [tasks, setTasks] = useState<Task[]>([]);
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
  const {
    status: taskStorageStatus,
    error: storageError,
    retryLoad: retryTaskLoad,
    retrySave: retryTaskSave,
  } = useTaskStorage(tasks, setTasks);

  // 3. Derived task and idea data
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

  // 4. Add, edit, and storage actions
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

  // 5. Page-level text and add composer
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

  // 6. Loading and storage error states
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
          onPress={retryTaskLoad}
          style={styles.storageRetryButton}
        >
          <Text style={styles.storageRetryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  // 7. Main screen layout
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

        {/* Header */}
        <AppHeader />

        {/* Dashboard */}
        <View style={[styles.dashboard, isWide && styles.wideDashboard]}>
          {/* Sidebar */}
          <View style={[styles.sidebar, isWide && styles.wideSidebar]}>
            <SummaryCard
              taskCount={tasks.length}
              activeCount={tasks.filter((task) => !task.completed).length}
              completedCount={completedCount}
              overdueCount={overdueCount}
            />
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

          {/* Main content */}
          <View style={styles.mainColumn}>
            {/* Tabs */}
            <TabBar
              tab={tab}
              taskCount={tasks.length}
              ideaCount={ideas.length}
              onChange={(item) => {
                setTab(item);
                cancelTaskEdit();
              }}
            />

            {/* Search */}
            <SearchBox tab={tab} query={query} onQueryChange={setQuery} />

            {/* Task filters */}
            {tab === 'Tasks' && (
              <TaskFilters
                category={category}
                taskStatus={taskStatus}
                statusCounts={statusCounts}
                onCategoryChange={setCategory}
                onStatusChange={setTaskStatus}
              />
            )}

            {/* Section heading */}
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

            {/* Task and idea list */}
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
                      onPress={() =>
                        setIdeas((current) => current.filter((item) => item.id !== idea.id))
                      }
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
