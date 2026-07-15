import { request } from './base';

export type TodoPriority = 'low' | 'medium' | 'high';

export type Todo = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: TodoPriority;
  created_at: string;
  updated_at: string;
};

export type TodoQuery = {
  search: string;
  completed: 'all' | 'true' | 'false';
  priority: 'all' | TodoPriority;
  sort: 'created_at' | 'updated_at' | 'priority' | 'title';
  order: 'asc' | 'desc';
};

export type TodoCreateInput = {
  title: string;
  description: string | null;
  priority: TodoPriority;
};

export type TodoUpdateInput = {
  title: string;
  description: string | null;
  completed: boolean;
  priority: TodoPriority;
};

export async function fetchTodos(query: TodoQuery): Promise<Todo[]> {
  const params = new URLSearchParams();

  if (query.search.trim()) {
    params.set('search', query.search.trim());
  }

  if (query.completed !== 'all') {
    params.set('completed', query.completed);
  }

  if (query.priority !== 'all') {
    params.set('priority', query.priority);
  }

  params.set('sort', query.sort);
  params.set('order', query.order);

  const search = params.toString();
  return request<Todo[]>(`/api/todos${search ? `?${search}` : ''}`);
}

export async function createTodo(payload: TodoCreateInput): Promise<Todo> {
  return request<Todo>('/api/todos', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateTodo(id: string, payload: TodoUpdateInput): Promise<Todo> {
  return request<Todo>(`/api/todos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteTodo(id: string): Promise<void> {
  await request<void>(`/api/todos/${id}`, {
    method: 'DELETE',
  });
}
