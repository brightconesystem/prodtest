import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App auth and todo flows', () => {
  it('renders the login form by default and can switch to register copy', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Todo workspace' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Need an account?' }));

    expect(screen.getByRole('button', { name: 'Register' })).toBeInTheDocument();
    expect(screen.getByText('Create an account to start tracking work.')).toBeInTheDocument();
  });

  it('signs in and allows creating a todo', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByRole('heading', { name: 'Your todos' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('Title'), 'Ship frontend CI setup');
    await user.type(screen.getByLabelText('Description'), 'Add lint and vitest commands');
    await user.click(screen.getByRole('button', { name: 'Add todo' }));

    expect(screen.getByRole('heading', { name: 'Ship frontend CI setup' })).toBeInTheDocument();
    expect(screen.getByText('Add lint and vitest commands')).toBeInTheDocument();
  });

  it('toggles a todo completion label after sign in', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    const toggleButton = screen.getByRole('button', { name: 'Mark as complete' });
    await user.click(toggleButton);

    expect(screen.getByRole('button', { name: 'Mark as incomplete' })).toBeInTheDocument();
  });
});
