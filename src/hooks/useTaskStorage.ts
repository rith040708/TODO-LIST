import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Task } from '../types';
import { loadTasks, saveTasks } from '../utils/taskStorage';

export type TaskStorageStatus = 'loading' | 'ready' | 'error';

export function useTaskStorage(
  tasks: Task[],
  setTasks: Dispatch<SetStateAction<Task[]>>,
) {
  const [status, setStatus] = useState<TaskStorageStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadSavedTasks() {
      setStatus('loading');
      setError(null);

      try {
        const storedTasks = await loadTasks();
        if (!isCurrent) return;

        setTasks(storedTasks);
        setStatus('ready');
      } catch (loadError) {
        console.error('Unable to load saved tasks from local storage.', loadError);
        if (!isCurrent) return;

        setError('Your saved tasks could not be loaded. Existing data was not overwritten.');
        setStatus('error');
      }
    }

    void loadSavedTasks();
    return () => {
      isCurrent = false;
    };
  }, [loadAttempt, setTasks]);

  useEffect(() => {
    if (status !== 'ready') return;

    let isCurrent = true;
    saveTasks(tasks)
      .then(() => {
        if (isCurrent) setError(null);
      })
      .catch((saveError: unknown) => {
        console.error('Unable to save tasks to local storage.', saveError);
        if (isCurrent) setStorageSaveError();
      });

    return () => {
      isCurrent = false;
    };
  }, [tasks, status]);

  function setStorageSaveError() {
    setError('Task changes could not be saved on this device.');
  }

  async function retrySave() {
    try {
      await saveTasks(tasks);
      setError(null);
    } catch (saveError) {
      console.error('Unable to save tasks to local storage.', saveError);
      setStorageSaveError();
    }
  }

  function retryLoad() {
    setLoadAttempt((attempt) => attempt + 1);
  }

  return {
    status,
    error,
    retryLoad,
    retrySave,
  };
}
