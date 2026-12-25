import { dueDateSchema, prioritySchema } from '../../model/schemas';
import type { Task } from '../../model/schemas';
import { PRIORITY_LABEL } from '../../model/taskPresentation';

type Schedule = Pick<Task, 'priority' | 'dueDate'>;
type Props = Schedule & {
  prefix: string;
  onPriorityChange: (value: Task['priority']) => void;
  onDueDateChange: (value: Task['dueDate']) => void;
  disabled?: boolean;
};

export default function TaskSchedule({ prefix, priority, dueDate, onPriorityChange, onDueDateChange, disabled }: Props) {
  return (
    <div className="task-schedule">
      <label htmlFor={`${prefix}-priority`}>
        Приоритет
        <select id={`${prefix}-priority`} value={priority} disabled={disabled} onChange={(event) => {
          const result = prioritySchema.safeParse(event.target.value);
          if (result.success) onPriorityChange(result.data);
        }}>
          {prioritySchema.options.map((value) => <option key={value} value={value}>{PRIORITY_LABEL[value]}</option>)}
        </select>
      </label>
      <label htmlFor={`${prefix}-due`}>
        Срок выполнения
        <input id={`${prefix}-due`} type="date" value={dueDate ?? ''} disabled={disabled} onChange={(event) => {
          const result = dueDateSchema.safeParse(event.target.value || null);
          if (result.success) onDueDateChange(result.data);
        }}/>
      </label>
    </div>
  );
}
