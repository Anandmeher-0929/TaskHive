import { useRef, useState } from 'react';
import { Sun, Moon, Download, Upload, Trash2, Zap, Github } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useTheme } from '../context/ThemeContext.jsx';

function Row({ label, description, children }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-border last:border-0 gap-4">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description && <p className="text-xs text-ink-muted mt-0.5">{description}</p>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`focus-ring w-11 h-6 rounded-pill relative transition-colors shrink-0 ${checked ? 'bg-accent' : 'bg-surface-sunken border border-border'}`}
      aria-pressed={checked}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-soft transition-transform ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`}
      />
    </button>
  );
}

export default function Settings({ tasks, categories, settings, onUpdateSettings, onExport, onImport, onClearAll, onConnectGithub, onDisconnectGithub, onSignOut }) {
  const { theme, setTheme } = useTheme();
  const fileRef = useRef(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [status, setStatus] = useState('');
  const [githubLoading, setGithubLoading] = useState(false);

  async function handleExport() {
    const data = await onExport();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flowline-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus('Data exported.');
  }

  function handleExcelExport() {
    const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
    const taskRows = tasks.map((task) => ({
      'Task ID': task.id,
      Title: task.title,
      Description: task.description,
      Status: task.completed ? 'Completed' : 'Open',
      Priority: task.priority,
      Category: categoryNames.get(task.category) || '',
      'Due Date': task.dueDate || '',
      'Due Time': task.dueTime || '',
      Favorite: task.favorite ? 'Yes' : 'No',
      Recurrence: task.recurrence || 'none',
      'Completed At': task.completedAt || '',
      'Created At': task.createdAt || ''
    }));
    const categoryRows = categories.map((category) => ({
      'Category ID': category.id,
      Name: category.name,
      Color: category.color,
      'Task Count': tasks.filter((task) => task.category === category.id).length
    }));
    const summaryRows = [
      { Metric: 'Account', Value: settings.authUser?.name || settings.authUser?.email || 'Local user' },
      { Metric: 'Exported At', Value: new Date().toISOString() },
      { Metric: 'Total Tasks', Value: tasks.length },
      { Metric: 'Open Tasks', Value: tasks.filter((task) => !task.completed).length },
      { Metric: 'Completed Tasks', Value: tasks.filter((task) => task.completed).length },
      { Metric: 'Favorite Tasks', Value: tasks.filter((task) => task.favorite).length },
      { Metric: 'Categories', Value: categories.length }
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(taskRows), 'Task Log');
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(categoryRows), 'Categories');
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(summaryRows), 'Summary');
    XLSX.writeFile(workbook, `tasktrack-task-log-${new Date().toISOString().slice(0, 10)}.xlsx`);
    setStatus('Excel task log exported.');
  }

  function handleImportClick() {
    fileRef.current?.click();
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result);
        await onImport(data);
        setStatus('Data imported.');
      } catch {
        setStatus('Could not read that file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleClear() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClearAll();
    setConfirmClear(false);
    setStatus('All data cleared.');
  }

  async function handleGithubConnect() {
    setGithubLoading(true);
    setStatus('');
    try {
      await onConnectGithub();
      setStatus('GitHub account connected.');
    } catch (error) {
      setStatus(error.message || 'Could not connect GitHub.');
    } finally {
      setGithubLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <section className="bg-surface-raised border border-border rounded-card px-5 shadow-soft mb-6">
        <h3 className="font-display font-semibold pt-5 pb-1">Account</h3>
        <Row label="GitHub account" description={settings.githubUser ? `Connected as @${settings.githubUser.login}.` : 'Use your GitHub profile name in the greeting.'}>
          {settings.githubUser ? (
            <button onClick={onDisconnectGithub} className="focus-ring text-xs font-semibold px-3 py-1.5 rounded-xl border border-border hover:bg-surface-sunken transition-colors">
              Disconnect
            </button>
          ) : (
            <button onClick={handleGithubConnect} disabled={githubLoading} className="focus-ring flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-ink text-surface disabled:opacity-60 transition-colors">
              <Github size={13} /> {githubLoading ? 'Waiting…' : 'Connect GitHub'}
            </button>
          )}
        </Row>
        <Row label="Sign out" description="Return to the TaskTrack login screen on this device.">
          <button onClick={onSignOut} className="focus-ring text-xs font-semibold px-3 py-1.5 rounded-xl border border-border hover:bg-surface-sunken transition-colors">
            Sign out
          </button>
        </Row>
      </section>

      <section className="bg-surface-raised border border-border rounded-card px-5 shadow-soft mb-6">
        <h3 className="font-display font-semibold pt-5 pb-1">Appearance</h3>
        <Row label="Theme" description="Switch between light and dark mode.">
          <div className="flex items-center gap-2 bg-surface-sunken rounded-xl p-1">
            <button
              onClick={() => setTheme('light')}
              className={`focus-ring flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${theme === 'light' ? 'bg-surface-raised shadow-soft text-ink' : 'text-ink-faint'}`}
            >
              <Sun size={13} /> Light
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`focus-ring flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${theme === 'dark' ? 'bg-surface-raised shadow-soft text-ink' : 'text-ink-faint'}`}
            >
              <Moon size={13} /> Dark
            </button>
          </div>
        </Row>
      </section>

      <section className="bg-surface-raised border border-border rounded-card px-5 shadow-soft mb-6">
        <h3 className="font-display font-semibold pt-5 pb-1">Tasks</h3>
        <Row label="Notifications" description="Get notified about upcoming and overdue tasks.">
          <Toggle checked={settings.notificationsEnabled} onChange={(v) => onUpdateSettings({ notificationsEnabled: v })} />
        </Row>
        <Row label="Default priority" description="Applied to new tasks unless you set one.">
          <select
            value={settings.defaultPriority}
            onChange={(e) => onUpdateSettings({ defaultPriority: e.target.value })}
            className="focus-ring bg-surface-sunken border border-border rounded-xl px-3 py-1.5 text-xs font-medium outline-none"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </Row>
        <Row label="Start of week" description="Used when calculating upcoming and weekly views.">
          <select
            value={settings.startOfWeek}
            onChange={(e) => onUpdateSettings({ startOfWeek: e.target.value })}
            className="focus-ring bg-surface-sunken border border-border rounded-xl px-3 py-1.5 text-xs font-medium outline-none"
          >
            <option value="sunday">Sunday</option>
            <option value="monday">Monday</option>
          </select>
        </Row>
      </section>

      <section className="bg-surface-raised border border-border rounded-card px-5 shadow-soft mb-6">
        <h3 className="font-display font-semibold pt-5 pb-1">Data</h3>
        <Row label="Export data" description="Save all your tasks and categories as a JSON file.">
          <button onClick={handleExport} className="focus-ring flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-border hover:bg-surface-sunken transition-colors">
            <Download size={13} /> Export
          </button>
        </Row>
        <Row label="Export Excel log" description="Download a workbook with your complete task history and summary.">
          <button onClick={handleExcelExport} className="focus-ring flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-accent text-white hover:brightness-110 transition-colors">
            <Download size={13} /> Excel
          </button>
        </Row>
        <Row label="Import data" description="Restore tasks and categories from a JSON file.">
          <button onClick={handleImportClick} className="focus-ring flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-border hover:bg-surface-sunken transition-colors">
            <Upload size={13} /> Import
          </button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleFileChange} />
        </Row>
        <Row label="Clear all data" description="Permanently delete every task and category.">
          <button
            onClick={handleClear}
            className="focus-ring flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-colors"
            style={
              confirmClear
                ? { background: 'var(--priority-high)', borderColor: 'var(--priority-high)', color: '#fff' }
                : { borderColor: 'var(--priority-high)', color: 'var(--priority-high)' }
            }
          >
            <Trash2 size={13} /> {confirmClear ? 'Confirm clear' : 'Clear data'}
          </button>
        </Row>
        {status && <p className="text-xs text-accent pb-4">{status}</p>}
      </section>

      <section className="bg-surface-raised border border-border rounded-card px-5 py-5 shadow-soft flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center shrink-0">
          <Zap size={17} className="text-white" strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-sm font-medium">TaskTrack 1.0.0</p>
          <p className="text-xs text-ink-muted mt-0.5">A calm, focused home for your tasks. Works fully offline.</p>
        </div>
      </section>
    </div>
  );
}
