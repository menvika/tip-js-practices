
import { validateTaskDraft } from "./src/form-validation.js";

const tasks = [];

const validResult = validateTaskDraft(
  {
    title: "  Изучить localStorage  ",
    id: "20",
    priority: "high"
  },
  tasks
);

const invalidResult = validateTaskDraft(
  {
    title: "   ",
    id: "20",
    priority: "high"
  },
  tasks
);

console.log("Корректные данные:", validResult);
console.log("Некорректные данные:", invalidResult);
