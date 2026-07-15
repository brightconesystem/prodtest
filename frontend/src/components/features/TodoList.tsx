import { CheckCircle2, Pencil, RefreshCcw, Trash2 } from 'lucide-react';
import type { Todo, TodoPriority, TodoUpdateInput } from '../../api-client/todos';
import { Alert } from '../ui/Alert';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Checkbox } from '../ui/Checkbox';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Skeleton } from '../ui/Skeleton';
import { Textarea } from '../ui/Textarea';

interface TodoListProps {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  savingId: string | null;
  deletingId: string | null;
  editingId: string | null;
  editDraft: TodoUpdateInput;
  onStartEdit: (todo: Todo) => void;
  onCancelEdit: () => void;
  onEditDraftChange: (field: keyof TodoUpdateInput, value: string | boolean | TodoPriority | null) => void;
  onSaveEdit: (id: string) => void;
  onToggleComplete: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onRetry: () => void;
}

function priorityTone(priority: TodoPriority): 'low' | 'medium' | 'high' {
  return priority;
}

export function TodoList({
  todos,
  loading,
  error,
  savingId,
  deletingId,
  editingId,
  editDraft,
  onStartEdit,
  onCancelEdit,
  onEditDraftChange,
  onSaveEdit,
  onToggleComplete,
  onDelete,
  onRetry,
}: TodoListProps) {
  if (loading) {
    return (
      <section aria-label="Loading todos" className="space-y-4">
        {[1, 2, 3].map((item) => (
          <Card key={item} className="rounded-3xl border-border/70 p-5">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
            <div className="mt-4 flex gap-3">
              <Skeleton className="h-9 w-24" />
              <Skeleton className="h-9 w-24" />
            </div>
          </Card>
        ))}
      </section>
    );
  }

  if (error) {
    return (
      <section className="space-y-4">
        <Alert tone="error">{error}</Alert>
        <Button variant="outline" onClick={onRetry} leftIcon={<RefreshCcw className="h-4 w-4" />}>
          Retry loading todos
        </Button>
      </section>
    );
  }

  if (!todos.length) {
    return (
      <Card className="rounded-3xl border-dashed border-border/70 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-xl font-semibold">No tasks found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Adjust your filters or create your first task to populate the authenticated todo list.
        </p>
      </Card>
    );
  }

  return (
    <section className="space-y-4" aria-live="polite">
      {todos.map((todo) => {
        const isEditing = editingId === todo.id;
        const isSaving = savingId === todo.id;
        const isDeleting = deletingId === todo.id;

        return (
          <Card key={todo.id} className="rounded-3xl border-border/70 p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex flex-1 gap-4">
                <Checkbox
                  checked={isEditing ? editDraft.completed : todo.completed}
                  onChange={() => (isEditing ? onEditDraftChange('completed', !editDraft.completed) : onToggleComplete(todo))}
                  aria-label={todo.completed ? `Mark ${todo.title} incomplete` : `Mark ${todo.title} complete`}
                  disabled={isSaving || isDeleting}
                  className="mt-1 shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-3">
                  {isEditing ? (
                    <div className="grid gap-3">
                      <div className="space-y-2">
                        <label htmlFor={`edit-title-${todo.id}`} className="text-sm font-medium">Title</label>
                        <Input
                          id={`edit-title-${todo.id}`}
                          value={editDraft.title}
                          onChange={(event) => onEditDraftChange('title', event.target.value)}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor={`edit-description-${todo.id}`} className="text-sm font-medium">Description</label>
                        <Textarea
                          id={`edit-description-${todo.id}`}
                          value={editDraft.description ?? ''}
                          onChange={(event) => onEditDraftChange('description', event.target.value)}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2 sm:max-w-[220px]">
                        <label htmlFor={`edit-priority-${todo.id}`} className="text-sm font-medium">Priority</label>
                        <Select
                          id={`edit-priority-${todo.id}`}
                          value={editDraft.priority}
                          onChange={(event) => onEditDraftChange('priority', event.target.value as TodoPriority)}
                          disabled={isSaving}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </Select>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className={`text-lg font-semibold ${todo.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                          {todo.title}
                        </h3>
                        <Badge tone={priorityTone(todo.priority)}>{todo.priority}</Badge>
                        {todo.completed ? <Badge tone="success">completed</Badge> : null}
                      </div>
                      <p className="text-sm text-muted-foreground">{todo.description || 'No description provided.'}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                        <span>Created: {new Date(todo.created_at).toLocaleString()}</span>
                        <span>Updated: {new Date(todo.updated_at).toLocaleString()}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 lg:justify-end">
                {isEditing ? (
                  <>
                    <Button onClick={() => onSaveEdit(todo.id)} disabled={isSaving || !editDraft.title.trim()}>
                      {isSaving ? 'Saving…' : 'Save'}
                    </Button>
                    <Button variant="ghost" onClick={onCancelEdit} disabled={isSaving}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => onToggleComplete(todo)}
                      disabled={isSaving || isDeleting}
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    >
                      {todo.completed ? 'Mark incomplete' : 'Mark complete'}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => onStartEdit(todo)}
                      disabled={isSaving || isDeleting}
                      leftIcon={<Pencil className="h-4 w-4" />}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => onDelete(todo.id)}
                      disabled={isDeleting || isSaving}
                      leftIcon={<Trash2 className="h-4 w-4" />}
                    >
                      {isDeleting ? 'Deleting…' : 'Delete'}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
