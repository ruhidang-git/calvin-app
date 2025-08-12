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
import { useFocusEffect } from '@react-navigation/native';
import { Plus, Calendar } from 'lucide-react-native';
import { TaskManager } from '@/services/TaskManager';
import { Task } from '@/types/Task';
import TaskCard from '@/components/TaskCard';
import { TaskCreationModal } from '@/components/TaskCreationModal';
import { CircularProgress } from '@/components/CircularProgress';

export default function TodayScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const colorScheme = useColorScheme();

  const isDark = colorScheme === 'dark';
  const styles = createStyles(isDark);

  // Load data on component mount
  useEffect(() => {
    loadTodaysTasks();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadTodaysTasks();
    }, [])
  );

  const loadTodaysTasks = async () => {
    const todaysTasks = await TaskManager.getTodaysTasks();
    setTasks(todaysTasks);
  };

  const handleTaskComplete = async (taskId: string) => {
    await TaskManager.toggleTaskComplete(taskId);
    loadTodaysTasks();
  };

  const handleTaskDelete = async (taskId: string) => {
    await TaskManager.deleteTask(taskId);
    loadTodaysTasks();
  };

  const completedTasks = tasks.filter(task => task.completed);
  const pendingTasks = tasks.filter(task => !task.completed);
  const completionPercentage = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Today</Text>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>
        
        <View style={styles.rightSection}>
          {tasks.length > 0 && (
            <View style={styles.progressSection}>
              <CircularProgress
                percentage={completionPercentage}
                size={60}
                strokeWidth={4}
               color="#20B2AA"
               completedTasks={completedTasks.length}
               totalTasks={tasks.length}
              />
            </View>
          )}
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {tasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Calendar size={64} color={isDark ? '#6b7280' : '#9ca3af'} />
              <Text style={styles.emptyTitle}>No tasks for today</Text>
              <Text style={styles.emptyDescription}>
                Add tasks to get started with your productive day
              </Text>
              <TouchableOpacity
                style={styles.emptyCreateButton}
                onPress={() => setShowCreateModal(true)}
              >
                <Text style={styles.emptyCreateButtonText}>Add First Task</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {pendingTasks.length > 0 && (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>To do</Text>
                  <View style={styles.tasksList}>
                    {pendingTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onPress={() => {}}
                        onComplete={() => handleTaskComplete(task.id)}
                        onDelete={() => handleTaskDelete(task.id)}
                        showDeleteButton={true}
                      />
                    ))}
                  </View>
                </View>
              )}

              {completedTasks.length > 0 && (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Completed</Text>
                  <View style={styles.tasksList}>
                    {completedTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onPress={() => {}}
                        onComplete={() => handleTaskComplete(task.id)}
                        onDelete={() => handleTaskDelete(task.id)}
                        showDeleteButton={true}
                      />
                    ))}
                  </View>
                </View>
              )}
            </>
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
        onTaskCreated={loadTodaysTasks}
        forceUnscheduled={false}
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
  dateText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#9ca3af' : '#6b7280',
    fontWeight: '400',
    marginTop: 2,
    flexWrap: 'wrap',
  },
  rightSection: {
    alignItems: 'center',
  },
  progressSection: {
    alignItems: 'center',
    gap: 8,
  },
  taskCountText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#9ca3af' : '#6b7280',
    fontWeight: '500',
  },
  createButton: {
    backgroundColor: '#14b8a6',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#14b8a6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 120,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: isDark ? '#d1d5db' : '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#9ca3af' : '#6b7280',
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 24,
    marginBottom: 24,
  },
  emptyCreateButton: {
    backgroundColor: '#ffb413',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#ffb413',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  emptyCreateButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: isDark ? '#ffffff' : '#111827',
    marginBottom: 12,
  },
  completedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  tasksList: {
    gap: 4,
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
});