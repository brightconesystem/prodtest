import { ArrowDownWideNarrow, Search, SlidersHorizontal } from 'lucide-react';
import type { TodoPriority, TodoQuery } from '../../api-client/todos';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

interface TodoFiltersProps {
  query: TodoQuery;
  loading: boolean;
  onChange: <K extends keyof TodoQuery>(field: K, value: TodoQuery[K]) => void;
  onRefresh: () => void;
}

export function TodoFilters({ query, loading, onChange, onRefresh }: TodoFiltersProps) {
  return (
    <Card className="rounded-3xl border-border/70 p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Search, filter, and sort</h2>
          <p className="mt-1 text-sm text-muted-foreground">Drive backend queries with the controls below.</p>
        </div>
        <div className="rounded-2xl bg-accent/10 p-3 text-accent">
          <SlidersHorizontal className="h-5 w-5" />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <div className="space-y-2 xl:col-span-2">
          <label htmlFor="todo-search" className="text-sm font-medium">Search</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="todo-search"
              value={query.search}
              onChange={(event) => onChange('search', event.target.value)}
              className="pl-10"
              placeholder="Search by title or description"
              disabled={loading}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="todo-completed" className="text-sm font-medium">Status</label>
          <Select
            id="todo-completed"
            value={query.completed}
            onChange={(event) => onChange('completed', event.target.value as TodoQuery['completed'])}
            disabled={loading}
          >
            <option value="all">All</option>
            <option value="true">Completed</option>
            <option value="false">Incomplete</option>
          </Select>
        </div>
        <div className="space-y-2">
          <label htmlFor="todo-priority-filter" className="text-sm font-medium">Priority</label>
          <Select
            id="todo-priority-filter"
            value={query.priority}
            onChange={(event) => onChange('priority', event.target.value as 'all' | TodoPriority)}
            disabled={loading}
          >
            <option value="all">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
        </div>
        <div className="space-y-2">
          <label htmlFor="todo-sort" className="text-sm font-medium">Sort by</label>
          <Select
            id="todo-sort"
            value={query.sort}
            onChange={(event) => onChange('sort', event.target.value as TodoQuery['sort'])}
            disabled={loading}
          >
            <option value="created_at">Created</option>
            <option value="updated_at">Updated</option>
            <option value="priority">Priority</option>
            <option value="title">Title</option>
          </Select>
        </div>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
        <div className="space-y-2">
          <label htmlFor="todo-order" className="text-sm font-medium">Order</label>
          <Select
            id="todo-order"
            value={query.order}
            onChange={(event) => onChange('order', event.target.value as TodoQuery['order'])}
            disabled={loading}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </Select>
        </div>
        <div className="flex items-end">
          <Button className="w-full" variant="outline" onClick={onRefresh} leftIcon={<ArrowDownWideNarrow className="h-4 w-4" />}>
            Refresh results
          </Button>
        </div>
      </div>
    </Card>
  );
}
