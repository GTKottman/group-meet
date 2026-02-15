import { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { tasks as tasksApi } from '../api/client';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { TextArea } from '../components/TextArea';
import { Select } from '../components/Select';
import { Avatar } from '../components/Avatar';
import { LoadingSpinner } from '../components/LoadingSpinner';
import type { Task, TaskStatus, UserListItem } from '../types';
import { TASK_STATUS_LABELS } from '../types';

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'done'];

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}

function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white border border-zinc-200 rounded-md p-3 cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium text-zinc-900 text-sm">{task.title}</p>
        <div className="flex gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="p-1 text-zinc-400 hover:text-zinc-600"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="p-1 text-zinc-400 hover:text-red-600"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
      {task.description && (
        <p className="text-sm text-zinc-500 mt-1 line-clamp-2">{task.description}</p>
      )}
      {task.assigned_to_name && (
        <div className="flex items-center gap-2 mt-3">
          <Avatar
            name={task.assigned_to_name}
            color={task.assigned_to_color || '#71717a'}
            size="sm"
          />
          <span className="text-xs text-zinc-500">{task.assigned_to_name.split(' ')[0]}</span>
        </div>
      )}
    </div>
  );
}

interface DragOverlayCardProps {
  task: Task;
}

function DragOverlayCard({ task }: DragOverlayCardProps) {
  return (
    <div className="bg-white border border-accent-300 rounded-md p-3 shadow-lg">
      <p className="font-medium text-zinc-900 text-sm">{task.title}</p>
      {task.description && (
        <p className="text-sm text-zinc-500 mt-1 line-clamp-2">{task.description}</p>
      )}
    </div>
  );
}

interface ColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}

function Column({ status, tasks, onEdit, onDelete }: ColumnProps) {
  const columnTasks = tasks.filter((t) => t.status === status).sort((a, b) => a.position - b.position);

  return (
    <div className="flex-1 min-w-[280px]">
      <div className="bg-zinc-100 rounded-md p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-zinc-700">{TASK_STATUS_LABELS[status]}</h3>
          <span className="text-sm text-zinc-500 bg-zinc-200 px-2 py-0.5 rounded-full">
            {columnTasks.length}
          </span>
        </div>
        <SortableContext items={columnTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2 min-h-[100px]">
            {columnTasks.map((task) => (
              <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}

interface TaskModalProps {
  task: Task | null;
  users: UserListItem[];
  onClose: () => void;
  onSave: (data: { title: string; description: string; assignedTo: number | null }) => Promise<void>;
  isNew?: boolean;
}

function TaskModal({ task, users, onClose, onSave, isNew }: TaskModalProps) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [assignedTo, setAssignedTo] = useState<string>(task?.assigned_to?.toString() || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave({
        title,
        description,
        assignedTo: assignedTo ? parseInt(assignedTo) : null,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <h2 className="text-lg font-semibold text-zinc-900 mb-4">
          {isNew ? 'New Task' : 'Edit Task'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title..."
            required
          />
          <TextArea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description..."
          />
          <Select
            label="Assign to"
            options={[
              { value: '', label: 'Unassigned' },
              ...users.map((u) => ({ value: u.id, label: u.display_name })),
            ]}
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving}>
              {isNew ? 'Create Task' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export function KanbanPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isNewTask, setIsNewTask] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    Promise.all([tasksApi.getAll(), tasksApi.getUsers()])
      .then(([tasksData, usersData]) => {
        setTasks(tasksData);
        setUsers(usersData);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;

    if (!over) return;

    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    // Determine target status and position
    let targetStatus: TaskStatus = activeTask.status;
    let targetPosition = activeTask.position;

    // Check if dropped over another task
    const overTask = tasks.find((t) => t.id === over.id);
    if (overTask) {
      targetStatus = overTask.status;
      targetPosition = overTask.position;
    }

    // If status or position changed, update
    if (targetStatus !== activeTask.status || targetPosition !== activeTask.position) {
      // Optimistic update
      const updatedTasks = tasks.map((t) => {
        if (t.id === activeTask.id) {
          return { ...t, status: targetStatus, position: targetPosition };
        }
        return t;
      });
      setTasks(updatedTasks);

      try {
        await tasksApi.move(activeTask.id, targetStatus, targetPosition);
        // Refresh to get correct positions
        const freshTasks = await tasksApi.getAll();
        setTasks(freshTasks);
      } catch {
        // Revert on error
        setTasks(tasks);
      }
    }
  };

  const handleCreateTask = async (data: { title: string; description: string; assignedTo: number | null }) => {
    const newTask = await tasksApi.create({
      title: data.title,
      description: data.description,
      assignedTo: data.assignedTo,
    });
    setTasks((prev) => [...prev, newTask]);
  };

  const handleUpdateTask = async (data: { title: string; description: string; assignedTo: number | null }) => {
    if (!editingTask) return;
    const updated = await tasksApi.update(editingTask.id, {
      title: data.title,
      description: data.description,
      assignedTo: data.assignedTo,
    });
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleDeleteTask = async (id: number) => {
    if (!confirm('Delete this task?')) return;
    await tasksApi.delete(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Task Board</h1>
          <p className="text-zinc-500 mt-1">Drag tasks between columns to update their status.</p>
        </div>
        <Button
          onClick={() => {
            setEditingTask(null);
            setIsNewTask(true);
          }}
        >
          Add Task
        </Button>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((status) => (
            <Column
              key={status}
              status={status}
              tasks={tasks}
              onEdit={(task) => {
                setEditingTask(task);
                setIsNewTask(false);
              }}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask && <DragOverlayCard task={activeTask} />}
        </DragOverlay>
      </DndContext>

      {/* Task Modal */}
      {(editingTask || isNewTask) && (
        <TaskModal
          task={editingTask}
          users={users}
          isNew={isNewTask}
          onClose={() => {
            setEditingTask(null);
            setIsNewTask(false);
          }}
          onSave={isNewTask ? handleCreateTask : handleUpdateTask}
        />
      )}
    </div>
  );
}
