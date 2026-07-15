import { FormEvent, useMemo, useState } from 'react';

export type AuthMode = 'login' | 'register';

export type Todo = {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
};

const seedTodos: Todo[] = [
  {
    id: '1',
    title: 'Review sprint board',
    description: 'Check auth and todo polish before release.',
    priority: 'high',
    completed: false,
  },
  {
    id: '2',
    title: 'Write regression checklist',
    description: 'Capture the current login and create-todo flow.',
    priority: 'medium',
    completed: true,
  },
];

export default function App() {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('jane@example.com');
  const [password, setPassword] = useState('password123');
  const [isAuthed, setIsAuthed] = useState(false);
  const [todos, setTodos] = useState<Todo[]>(seedTodos);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const remainingCount = useMemo(
    () => todos.filter((todo) => !todo.completed).length,
    [todos],
  );

  const handleAuthSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email || !password) {
      return;
    }
    setIsAuthed(true);
  };

  const handleCreateTodo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) {
      return;
    }

    setTodos((current) => [
      {
        id: String(current.length + 1),
        title: title.trim(),
        description: description.trim(),
        priority: 'medium',
        completed: false,
      },
      ...current,
    ]);
    setTitle('');
    setDescription('');
  };

  const toggleTodo = (todoId: string) => {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === todoId ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  };

  if (!isAuthed) {
    return (
      <main>
        <h1>Todo workspace</h1>
        <p>{authMode === 'login' ? 'Sign in to manage your todos.' : 'Create an account to start tracking work.'}</p>
        <form onSubmit={handleAuthSubmit} aria-label="auth form">
          <label htmlFor="email">Email</label>
          <input id="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button type="submit">{authMode === 'login' ? 'Sign in' : 'Register'}</button>
        </form>
        <button type="button" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
          {authMode === 'login' ? 'Need an account?' : 'Already have an account?'}
        </button>
      </main>
    );
  }

  return (
    <main>
      <h1>Your todos</h1>
      <p>{remainingCount} tasks remaining</p>
      <form onSubmit={handleCreateTodo} aria-label="create todo form">
        <label htmlFor="todo-title">Title</label>
        <input id="todo-title" value={title} onChange={(event) => setTitle(event.target.value)} />
        <label htmlFor="todo-description">Description</label>
        <textarea
          id="todo-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        <button type="submit">Add todo</button>
      </form>

      <ul aria-label="todo list">
        {todos.map((todo) => (
          <li key={todo.id}>
            <h2>{todo.title}</h2>
            <p>{todo.description}</p>
            <p>Priority: {todo.priority}</p>
            <button type="button" onClick={() => toggleTodo(todo.id)}>
              Mark as {todo.completed ? 'incomplete' : 'complete'}
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
