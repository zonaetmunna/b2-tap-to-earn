import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type AdminTask } from '@/shared/api/client';

const EMPTY = {
  title: '',
  type: 'link',
  target: '',
  reward: '1000',
  icon: '⭐',
  isActive: true,
  sortOrder: 0,
  sponsor: '',
  budget: '0',
  costPerComplete: '0',
};

export function Tasks() {
  const qc = useQueryClient();
  const q = useQuery<AdminTask[]>({ queryKey: ['adminTasks'], queryFn: api.tasks });
  const [form, setForm] = useState(EMPTY);

  const inv = () => qc.invalidateQueries({ queryKey: ['adminTasks'] });
  const create = useMutation({
    mutationFn: () =>
      api.createTask({
        ...form,
        reward: Number(form.reward),
        budget: Number(form.budget),
        costPerComplete: Number(form.costPerComplete),
      }),
    onSuccess: () => {
      inv();
      setForm(EMPTY);
    },
  });
  const toggle = useMutation({
    mutationFn: (t: AdminTask) => api.updateTask(t._id, { isActive: !t.isActive }),
    onSuccess: inv,
  });
  const del = useMutation({ mutationFn: (id: string) => api.deleteTask(id), onSuccess: inv });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Tasks</h1>

      <div className="space-y-2 rounded-xl border bg-card p-4">
        <h2 className="font-semibold">New task</h2>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <input
            className="rounded border bg-background px-2 py-1"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <select
            className="rounded border bg-background px-2 py-1"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="link">link</option>
            <option value="invite">invite</option>
            <option value="balance">balance</option>
          </select>
          <input
            className="rounded border bg-background px-2 py-1"
            placeholder="Target (url / number)"
            value={form.target}
            onChange={(e) => setForm({ ...form, target: e.target.value })}
          />
          <input
            className="rounded border bg-background px-2 py-1"
            type="number"
            placeholder="Reward"
            value={form.reward}
            onChange={(e) => setForm({ ...form, reward: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
          <input
            className="rounded border bg-background px-2 py-1"
            placeholder="Sponsor (optional — makes it a paid task)"
            value={form.sponsor}
            onChange={(e) => setForm({ ...form, sponsor: e.target.value })}
          />
          <input
            className="rounded border bg-background px-2 py-1"
            type="number"
            placeholder="Ad budget"
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
          />
          <input
            className="rounded border bg-background px-2 py-1"
            type="number"
            placeholder="Cost / completion (your revenue)"
            value={form.costPerComplete}
            onChange={(e) => setForm({ ...form, costPerComplete: e.target.value })}
          />
        </div>
        <button
          type="button"
          onClick={() => create.mutate()}
          disabled={!form.title}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Add task
        </button>
      </div>

      <div className="space-y-2">
        {(q.data ?? []).map((t) => (
          <div key={t._id} className="flex items-center gap-3 rounded-xl border bg-card p-3">
            <span className="text-xl">{t.icon || '⭐'}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 font-medium">
                {t.title}
                {t.sponsor && (
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-600">
                    Sponsored · {t.sponsor}
                  </span>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {t.type} · target {t.target || '—'} · +{t.reward}
                {(t.costPerComplete ?? 0) > 0 &&
                  ` · revenue ${t.spent ?? 0}/${t.budget ?? 0} · ${t.completions ?? 0} completions`}
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggle.mutate(t)}
              className="rounded bg-secondary px-2 py-1 text-xs"
            >
              {t.isActive ? 'Active' : 'Hidden'}
            </button>
            <button
              type="button"
              onClick={() => del.mutate(t._id)}
              className="rounded bg-destructive/10 px-2 py-1 text-xs text-destructive"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
