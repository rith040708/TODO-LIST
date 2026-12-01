import type { Category, Idea, Task } from './types';

export const taskCategories: Category[] = [
  'Study',
  'Work',
  'Personal',
  'Project',
  'Health',
];

export const categories: ('All' | Category)[] = ['All', ...taskCategories];
export const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const initialTasks: Task[] = [
  {
    id: 1,
    title: 'Review biology lecture notes',
    category: 'Study',
    priority: 'High',
    due: 'Today',
    completed: false,
  },
  {
    id: 2,
    title: 'Send the project update',
    category: 'Work',
    priority: 'Medium',
    due: 'Today',
    completed: false,
  },
  {
    id: 3,
    title: 'Book a dentist appointment',
    category: 'Health',
    priority: 'Low',
    due: 'Yesterday',
    completed: false,
    overdue: true,
  },
  {
    id: 4,
    title: 'Pick up groceries',
    category: 'Personal',
    priority: 'Low',
    due: 'Done',
    completed: true,
  },
];

export const initialIdeas: Idea[] = [
  { id: 1, title: 'Start a small herb garden on the balcony' },
  { id: 2, title: 'Try a no-phone Sunday morning routine' },
];

export const categoryColors: Record<Category, { bg: string; text: string }> = {
  Study: { bg: '#E9E8FF', text: '#5B50B7' },
  Work: { bg: '#E5F0FF', text: '#3971B8' },
  Personal: { bg: '#FCE9E5', text: '#B65B48' },
  Project: { bg: '#F3E8FA', text: '#8D58A6' },
  Health: { bg: '#E2F3E8', text: '#398459' },
};
