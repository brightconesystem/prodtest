import { PlusCircle } from 'lucide-react';
import type { TodoCreateInput, TodoPriority } from '../../api-client/todos';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';

interface TodoComposerProps {
  form: TodoCreateInput;
  loading: boolean;
  onChange: (field: keyof TodoCreateInput, value: string | TodoPriority | null) => void;
  onSubmit: () => void;
}

export function TodoComposer({ form, loading, onChange, onSubmit }: TodoComposerProps) {
  return (
    <Card className="rounded-3xl border-border/70 p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Create a new task</h2>
          <p className="mt-1 text-sm text-muted-foreground">Capture a title, description, and priority before saving.</p>
        </div>
        <div className="rounded-2xl bg-primary/10 p-3 text-primary">
          <PlusCircle className="h-5 w-5" />
        </div>
      </div>
      <div className="grid gap-4">
        <div className="space-y-2">
          <label htmlFor="todo-title" className="text-sm font-medium">
            Title <span aria-hidden="true" className="text-primary">*</span>
          </label>
          <Input
            id="todo-title"
            value={form.title}
            onChange={(event) => onChange('title', event.target.value)}
            placeholder="Ship onboarding checklist"
            aria-required="true"
            disabled={loading}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="todo-description" className="text-sm font-medium">Description</label>
          <Textarea
            id="todo-description"
            value={form.description ?? ''}
            onChange={(event) => onChange('description', event.target.value)}
            placeholder="Optional notes, acceptance criteria, or context"
            disabled={loading}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="todo-priority" className="text-sm font-medium">Priority</label>
          <Select
            id="todo-priority"
            value={form.priority}
            onChange={(event) => onChange('priority', event.target.value as TodoPriority)}
            disabled={loading}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
        </div>
        <Button
          onClick={onSubmit}
          disabled={loading || !form.title.trim()}
          aria-disabled={loading || !form.title.trim()}
          leftIcon={<PlusCircle className="h-4 w-4" />}
        >
          {loading ? 'Saving task…' : 'Add task'}
        </Button>
      </div>
    </Card>
  );
}
