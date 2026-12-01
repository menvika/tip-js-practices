import { useEffect, useRef, useState } from 'react';

const emptySnapshot = () => ({ tasks: [], categories: [], meta: { total: 0 } });

export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState(emptySnapshot);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);
  const mounted = useRef(false);
  const mutationController = useRef(null);
  const mutationLock = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      mutationController.current?.abort();
      mutationController.current = null;
    };
  }, []);

  const q = filters.q;
  const completed = filters.completed;
  const priority = filters.priority;
  const categoryId = filters.categoryId;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setStatus('loading');
    setError(null);

    async function load() {
      try {
        const result = await api.loadInitialData(
          { q, completed, priority, categoryId },
          { signal: controller.signal },
        );
        if (!active || !mounted.current || controller.signal.aborted) return;
        setSnapshot(result);
        setStatus('ready');
      } catch (loadError) {
        if (!active || !mounted.current || controller.signal.aborted) return;
        setError(loadError);
        setStatus('error');
      }
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [api, q, completed, priority, categoryId, revision]);

  async function mutate(operation) {
    if (!mounted.current || mutationLock.current) return false;

    mutationLock.current = true;
    const controller = new AbortController();
    mutationController.current = controller;
    setPending(true);
    setMutationError(null);

    try {
      await operation({ signal: controller.signal });
      if (!mounted.current || controller.signal.aborted) return false;
      setRevision((value) => value + 1);
      return true;
    } catch (operationError) {
      if (mounted.current && !controller.signal.aborted) {
        setMutationError(operationError);
      }
      return false;
    } finally {
      if (mutationController.current === controller) mutationController.current = null;
      mutationLock.current = false;
      if (mounted.current) setPending(false);
    }
  }

  return {
    snapshot,
    status,
    error,
    mutationError,
    pending,
    refresh() {
      setRevision((value) => value + 1);
    },
    saveTask(id, value) {
      return mutate((options) => id === null
        ? api.createTask(value, options)
        : api.updateTask(id, value, options));
    },
    toggleTask(task) {
      return mutate((options) => api.setTaskCompleted(task.id, !task.completed, options));
    },
    deleteTask(id) {
      return mutate((options) => api.deleteTask(id, options));
    },
    resetData() {
      return mutate((options) => api.resetDemoData(options));
    },
  };
}
