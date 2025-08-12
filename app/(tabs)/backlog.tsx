import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Inbox } from 'lucide-react-native';
import { TaskManager } from '@/services/TaskManager';
import { Task } from '@/types/Task';
import TaskCard from '@/components/TaskCard';
import { TaskCreationModal } from '@/components/TaskCreationModal';

export default function BacklogScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const colorScheme = useColorScheme();

  const isDark = colorScheme === 'dark';
  const styles = createStyles(isDark);

  // Load data on component mount
  useEffect(() => {
    loadBacklogTasks();
  }, []);


  const loadBacklogTasks = async () => {
    const unscheduledTasks = await TaskManager.getUnscheduledTasks();
    setTasks(unscheduledTasks);
  };

  const handleTaskComplete = async (taskId: string) => {
    await TaskManager.toggleTaskComplete(taskId);
    loadBacklogTasks();
  };

  const handleTaskDelete = async (taskId: string) => {
    await TaskManager.deleteTask(taskId);
    loadBacklogTasks();
  };

  const handleScheduleForToday = async (taskId: string) => {
    await TaskManager.updateTask(taskId, { scheduledDate: new Date() });
    loadBacklogTasks();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Backlog</Text>
          <Text style={styles.subtitle}>
            Tasks waiting to be scheduled
          </Text>
        </View>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {tasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Inbox size={64} color={isDark ? '#6b7280' : '#9ca3af'} />
              <Text style={styles.emptyTitle}>Backlog is empty</Text>
              <Text style={styles.emptyDescription}>
                Add tasks to your backlog and schedule them when you're ready
              </Text>
              <TouchableOpacity
                style={styles.emptyCreateButton}
                onPress={() => setShowCreateModal(true)}
              >
                <Text style={styles.emptyCreateButtonText}>Add First Task</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.tasksList}>
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onPress={() => {}}
                  onComplete={() => handleTaskComplete(task.id)}
                  onDelete={() => handleTaskDelete(task.id)}
                  onScheduleForToday={() => handleScheduleForToday(task.id)}
                  showMoveToToday={true}
                  hideCheckbox={true}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowCreateModal(true)}
      >
        <Plus size={24} color="#ffffff" strokeWidth={2.5} />
      </TouchableOpacity>

      <TaskCreationModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onTaskCreated={loadBacklogTasks}
        forceUnscheduled={true}
      />
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#0a0a0a' : '#f8fdf9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#333333' : '#e5e7eb',
    height: 100,
  },
  headerContent: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: isDark ? '#ffffff' : '#111827',
    flexWrap: 'wrap',
  },
  createButton: {
    // Removed - using FAB instead
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 120,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#9ca3af' : '#6b7280',
    fontWeight: '500',
    marginTop: 2,
    flexWrap: 'wrap',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: isDark ? '#d1d5db' : '#374151',
    marginTop: 16,
  },
  emptyDescription: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#9ca3af' : '#6b7280',
    textAlign: 'center',
    marginTop: 8,
    marginHorizontal: 40,
    lineHeight: 24,
  },
  emptyCreateButton: {
    backgroundColor: '#ffb413',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 24,
  },
  emptyCreateButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#ffb413',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ffb413',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  tasksList: {
    gap: 4,
  },
});