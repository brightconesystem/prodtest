import { ListChecks, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { loginUser, registerAndLogin } from './api-client/auth';
import { clearAuthToken, getStoredAuthToken, ApiError } from './api-client/base';
import {
  createTodo,
  deleteTodo,
  fetchTodos,
  type Todo,
  type TodoCreateInput,
  type TodoPriority,
  type TodoQuery,
  type TodoUpdateInput,
  updateTodo,
} from './api-client/todos';
import { AuthPanel } from './components/features/AuthPanel';
import { TodoComposer } from './components/features/TodoComposer';
import { TodoFilters } from './components/features/TodoFilters';
import { TodoList } from './components/features/TodoList';
import { AppShell } from './components/layout/AppShell';
import { Alert } from './components/ui/Alert';
import { Button } from './components/ui/Button';
import { Card } from './components/ui/Card';
import { useTheme } from './hooks/useTheme';

const defaultQuery: TodoQuery = {
  search: '',
  completed: 'all',
  priority: 'all',
  sort: 'updated_at',
  order: 'desc',
};

const emptyCreateForm: TodoCreateInput = {
  title: '',
  description: '',
  priority: 'medium',
};

const emptyEditForm: TodoUpdateInput = {
  title: '',
  description: '',
  completed: false,
  priority: 'medium',
};

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [todosLoading, setTodosLoading] = useState(false);
  const [todosError, setTodosError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createLoading, setCreateLoading] = useState(false);
  const [query, setQuery] = useState<TodoQuery>(defaultQuery);
  const [createForm, setCreateForm] = useState<TodoCreateInput>(emptyCreateForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<TodoUpdateInput>(emptyEditForm);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getStoredAuthToken()));

  const summary = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((todo) => todo.completed).length;
    const highPriority = todos.filter((todo) => todo.priority === 'high').length;

    return { total, completed, highPriority };
  }, [todos]);

  const loadTodos = async () => {
    setTodosLoading(true);
    setTodosError(null);

    try {
      const data = await fetchTodos(query);
      setTodos(data);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setIsAuthenticated(false);
        setTodos([]);
        return;
      }

      setTodosError(error instanceof Error ? error.message : 'Unable to load todos.');
    } finally {
      setTodosLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    void loadTodos();
  }, [isAuthenticated, query]);

  const handleAuthSubmit = async () => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      if (authMode === 'login') {
        await loginUser({ email, password });
      } else {
        await registerAndLogin({ email, password });
      }

      setIsAuthenticated(true);
      setPassword('');
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to authenticate.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    setIsAuthenticated(false);
    setTodos([]);
    setEditingId(null);
    setAuthMode('login');
  };

  const handleCreateFormChange = (field: keyof TodoCreateInput, value: string | TodoPriority | null) => {
    setCreateForm((current) => ({ ...current, [field]: value }));
  };

  const handleCreateTodo = async () => {
    setCreateLoading(true);
    setCreateError(null);

    try {
      await createTodo({
        title: createForm.title.trim(),
        description: createForm.description?.trim() ? createForm.description.trim() : null,
        priority: createForm.priority,
      });
      setCreateForm(emptyCreateForm);
      await loadTodos();
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : 'Unable to create todo.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleStartEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditDraft({
      title: todo.title,
      description: todo.description,
      completed: todo.completed,
      priority: todo.priority,
    });
  };

  const handleEditDraftChange = (field: keyof TodoUpdateInput, value: string | boolean | TodoPriority | null) => {
    setEditDraft((current) => ({ ...current, [field]: value } as TodoUpdateInput));
  };

  const handleSaveEdit = async (id: string) => {
    setSavingId(id);

    try {
      await updateTodo(id, {
        title: editDraft.title.trim(),
        description: editDraft.description?.trim() ? editDraft.description.trim() : null,
        completed: editDraft.completed,
        priority: editDraft.priority,
      });
      setEditingId(null);
      await loadTodos();
    } catch (error) {
      setTodosError(error instanceof Error ? error.message : 'Unable to update todo.');
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleComplete = async (todo: Todo) => {
    setSavingId(todo.id);

    try {
      await updateTodo(todo.id, {
        title: todo.title,
        description: todo.description,
        completed: !todo.completed,
        priority: todo.priority,
      });
      await loadTodos();
    } catch (error) {
      setTodosError(error instanceof Error ? error.message : 'Unable to update completion state.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);

    try {
      await deleteTodo(id);
      if (editingId === id) {
        setEditingId(null);
      }
      await loadTodos();
    } catch (error) {
      setTodosError(error instanceof Error ? error.message : 'Unable to delete todo.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AppShell theme={theme} onToggleTheme={toggleTheme} isAuthenticated={isAuthenticated} onLogout={handleLogout}>
      {!isAuthenticated ? (
        <AuthPanel
          mode={authMode}
          email={email}
          password={password}
          error={authError}
          loading={authLoading}
          onChangeEmail={setEmail}
          onChangePassword={setPassword}
          onSubmit={handleAuthSubmit}
          onSwitchMode={setAuthMode}
        />
      ) : (
        <div className="space-y-6">
          <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <Card className="rounded-3xl border-border/70 p-6 sm:p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm text-primary">
                    <ShieldCheck className="h-4 w-4" />
                    Bearer-authenticated tasks
                  </div>
                  <div>
                    <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Your unified todo command center</h2>
                    <p className="mt-3 max-w-2xl text-base text-muted-foreground">
                      Create, search, filter, sort, and update tasks with a BrightCone-inspired interface built on secure API contracts.
                    </p>
                  </div>
                </div>
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-primary text-primary-foreground shadow-glow animate-float">
                  <ListChecks className="h-7 w-7" />
                </div>
              </div>
            </Card>

            <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
              {[
                { label: 'Total tasks', value: summary.total },
                { label: 'Completed', value: summary.completed },
                { label: 'High priority', value: summary.highPriority },
              ].map((item) => (
                <Card key={item.label} className="rounded-3xl border-border/70 p-5">
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="mt-2 text-3xl font-semibold">{item.value}</p>
                </Card>
              ))}
            </div>
          </section>

          {createError ? <Alert tone="error">{createError}</Alert> : null}

          <section className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
            <div className="space-y-6">
              <TodoComposer form={createForm} loading={createLoading} onChange={handleCreateFormChange} onSubmit={handleCreateTodo} />
              <TodoFilters
                query={query}
                loading={todosLoading}
                onChange={(field, value) => setQuery((current) => ({ ...current, [field]: value }))}
                onRefresh={() => {
                  void loadTodos();
                }}
              />
            </div>

            <TodoList
              todos={todos}
              loading={todosLoading}
              error={todosError}
              savingId={savingId}
              deletingId={deletingId}
              editingId={editingId}
              editDraft={editDraft}
              onStartEdit={handleStartEdit}
              onCancelEdit={() => setEditingId(null)}
              onEditDraftChange={handleEditDraftChange}
              onSaveEdit={handleSaveEdit}
              onToggleComplete={handleToggleComplete}
              onDelete={handleDelete}
              onRetry={() => {
                void loadTodos();
              }}
            />
          </section>

          <div className="flex justify-end">
            <Button variant="ghost" onClick={handleLogout}>
              Sign out
            </Button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
