import { categories as seedCategories, tasks as seedTasks } from './data.js';
import { selectTasks, findTask } from './task-service.js';

export function createStore() {
  const tasks = seedTasks.map(task => ({ ...task }));
  const categories = seedCategories.map(category => ({ ...category }));

  return {
    listTasks: filters => selectTasks(tasks, filters),
    getTask: id => findTask(tasks, id),
    listCategories: () => categories.map(category => ({ ...category })),

    createTask: title => {
      const task = {
        id: Math.max(0, ...tasks.map(task => task.id)) + 1,
        title,
        completed: false,
        priority: 'medium',
        categoryId: categories[0]?.id ?? null,
      };

      tasks.push(task);
      return { ...task };
    },
  };
}