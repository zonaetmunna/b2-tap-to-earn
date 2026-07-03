import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '@/features/auth/auth.store';
import { Layout } from '@/app/Layout';
import { Login } from '@/features/auth/Login';
import { Dashboard } from '@/features/dashboard/Dashboard';
import { Analytics } from '@/features/analytics/Analytics';
import { Users } from '@/features/users/Users';
import { Leaderboard } from '@/features/leaderboard/Leaderboard';
import { Config } from '@/features/economy/Config';
import { BattlePass } from '@/features/battlepass/BattlePass';
import { Tasks } from '@/features/tasks/Tasks';
import { Broadcast } from '@/features/broadcast/Broadcast';

export default function App() {
  const authed = useAuth((s) => s.authed);
  if (!authed) return <Login />;

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/users" element={<Users />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/config" element={<Config />} />
        <Route path="/battlepass" element={<BattlePass />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/broadcast" element={<Broadcast />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
