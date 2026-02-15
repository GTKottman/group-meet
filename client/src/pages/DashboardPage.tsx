import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { tasks as tasksApi, preferences as prefsApi } from '../api/client';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { LoadingSpinner } from '../components/LoadingSpinner';
import type { Task, UserWithPreferences } from '../types';

export function DashboardPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [teamMembers, setTeamMembers] = useState<UserWithPreferences[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([tasksApi.getAll(), prefsApi.getAll()])
      .then(([tasksData, membersData]) => {
        setTasks(tasksData);
        setTeamMembers(membersData);
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const myTasks = tasks.filter((t) => t.assigned_to === user?.id);
  const inProgressTasks = myTasks.filter((t) => t.status === 'in_progress');
  const todoTasks = myTasks.filter((t) => t.status === 'todo');

  const taskStats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">
          Welcome back, {user?.displayName.split(' ')[0]}
        </h1>
        <p className="text-zinc-500 mt-1">
          Here's what's happening with your team today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-sm text-zinc-500">Total Tasks</p>
          <p className="text-2xl font-bold text-zinc-900 mt-1">{taskStats.total}</p>
        </Card>
        <Card padding="sm">
          <p className="text-sm text-zinc-500">To Do</p>
          <p className="text-2xl font-bold text-zinc-900 mt-1">{taskStats.todo}</p>
        </Card>
        <Card padding="sm">
          <p className="text-sm text-zinc-500">In Progress</p>
          <p className="text-2xl font-bold text-accent-600 mt-1">{taskStats.inProgress}</p>
        </Card>
        <Card padding="sm">
          <p className="text-sm text-zinc-500">Completed</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{taskStats.done}</p>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* My Tasks */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-zinc-900">My Tasks</h2>
            <Link
              to="/tasks"
              className="text-sm text-accent-600 hover:text-accent-700 font-medium"
            >
              View all
            </Link>
          </div>

          {myTasks.length === 0 ? (
            <p className="text-zinc-500 text-sm py-4">No tasks assigned to you yet.</p>
          ) : (
            <div className="space-y-3">
              {inProgressTasks.slice(0, 2).map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 p-3 bg-accent-50 rounded-md"
                >
                  <div className="w-2 h-2 rounded-full bg-accent-500 mt-2" />
                  <div>
                    <p className="font-medium text-zinc-900">{task.title}</p>
                    <p className="text-sm text-zinc-500">In Progress</p>
                  </div>
                </div>
              ))}
              {todoTasks.slice(0, 2).map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 p-3 bg-zinc-50 rounded-md"
                >
                  <div className="w-2 h-2 rounded-full bg-zinc-300 mt-2" />
                  <div>
                    <p className="font-medium text-zinc-900">{task.title}</p>
                    <p className="text-sm text-zinc-500">To Do</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Team Members */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-zinc-900">Team Members</h2>
            <Link
              to="/group"
              className="text-sm text-accent-600 hover:text-accent-700 font-medium"
            >
              View all
            </Link>
          </div>

          <div className="space-y-3">
            {teamMembers.map((member) => {
              const hasPrefs = Object.keys(member.preferences).length > 0;
              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 bg-zinc-50 rounded-md"
                >
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={member.displayName}
                      color={member.avatarColor}
                      size="md"
                    />
                    <div>
                      <p className="font-medium text-zinc-900">{member.displayName}</p>
                      <p className="text-sm text-zinc-500">
                        {hasPrefs ? 'Preferences filled' : 'No preferences yet'}
                      </p>
                    </div>
                  </div>
                  {member.id === user?.id && (
                    <span className="text-xs bg-accent-100 text-accent-700 px-2 py-1 rounded-full">
                      You
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Quick Links */}
      <Card>
        <h2 className="text-lg font-semibold text-zinc-900 mb-4">Quick Actions</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Link
            to="/preferences"
            className="flex items-center gap-3 p-4 bg-zinc-50 rounded-md hover:bg-zinc-100 transition-colors"
          >
            <div className="w-10 h-10 bg-accent-100 rounded-md flex items-center justify-center">
              <svg
                className="w-5 h-5 text-accent-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-zinc-900">Update Preferences</p>
              <p className="text-sm text-zinc-500">Share what you like</p>
            </div>
          </Link>

          <Link
            to="/tasks"
            className="flex items-center gap-3 p-4 bg-zinc-50 rounded-md hover:bg-zinc-100 transition-colors"
          >
            <div className="w-10 h-10 bg-accent-100 rounded-md flex items-center justify-center">
              <svg
                className="w-5 h-5 text-accent-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-zinc-900">Task Board</p>
              <p className="text-sm text-zinc-500">Manage team tasks</p>
            </div>
          </Link>

          <Link
            to="/group"
            className="flex items-center gap-3 p-4 bg-zinc-50 rounded-md hover:bg-zinc-100 transition-colors"
          >
            <div className="w-10 h-10 bg-accent-100 rounded-md flex items-center justify-center">
              <svg
                className="w-5 h-5 text-accent-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-zinc-900">Group Overview</p>
              <p className="text-sm text-zinc-500">See everyone's prefs</p>
            </div>
          </Link>
        </div>
      </Card>
    </div>
  );
}
