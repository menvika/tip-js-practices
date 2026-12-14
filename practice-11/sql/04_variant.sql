-- Вариант 8: доля выполненных задач в каждой категории, в процентах.
-- LEFT JOIN сохраняет пустые категории; COALESCE задаёт для них 0.0.
SELECT c.id, c.name AS category_name,
       COALESCE(
         round(
           100.0 * count(t.id) FILTER (WHERE t.completed = true)
           / NULLIF(count(t.id), 0),
           1
         ),
         0.0
       ) AS completed_percent
FROM public.categories AS c
LEFT JOIN public.tasks AS t ON t.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;
