export type Category = 'Study' | 'Work' | 'Personal' | 'Project' | 'Health';
export type Priority = 'Low' | 'Medium' | 'High';
export type Tab = 'Tasks' | 'Ideas';
export type TaskStatus = 'All' | 'Active' | 'Completed';

export type Task = {
  id: number;
  title: string;
  category: Category;
  priority: Priority;
  due: string;
  dueDate?: string;
  completed: boolean;
  overdue?: boolean;
};

export type Idea = {
  id: number;
  title: string;
};
