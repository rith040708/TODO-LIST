import AsyncStorage from '@react-native-async-storage/async-storage';
import { initialTasks, taskCategories } from '../constants';
import type { Task } from '../types';

const taskStorageKey = '@todo/tasks';

function isStoredTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;

  const task = value as Record<string, unknown>;
  return (
    typeof task.id === 'number' &&
    Number.isFinite(task.id) &&
    typeof task.title === 'string' &&
    taskCategories.some((category) => category === task.category) &&
    ['Low', 'Medium', 'High'].some((priority) => priority === task.priority) &&
    typeof task.due === 'string' &&
    typeof task.completed === 'boolean' &&
    (task.dueDate === undefined || typeof task.dueDate === 'string') &&
    (task.overdue === undefined || typeof task.overdue === 'boolean')
  );
}

function isStoredTaskList(value: unknown): value is Task[] {
  return Array.isArray(value) && value.every(isStoredTask);
}

export async function loadTasks(): Promise<Task[]> {
  const storedTasks = await AsyncStorage.getItem(taskStorageKey);
  const parsedTasks: unknown = storedTasks === null ? initialTasks : JSON.parse(storedTasks);

  if (!isStoredTaskList(parsedTasks)) {
    throw new Error('Saved task data has an invalid format.');
  }

  return parsedTasks;
}

export function saveTasks(tasks: Task[]) {
  return AsyncStorage.setItem(taskStorageKey, JSON.stringify(tasks));
}
