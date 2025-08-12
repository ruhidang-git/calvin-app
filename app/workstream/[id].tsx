import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Plus, ExternalLink, FolderOpen } from 'lucide-react-native';
import { TaskManager } from '@/services/TaskManager';
import { Task, Workstream } from '@/types/Task';
import TaskCard from '@/components/TaskCard';
import { TaskCreationModal } from '@/components/TaskCreationModal';

export default function WorkstreamDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [workstream, setWorkstream] = useState<Workstream | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const colorScheme = useColorScheme();

  const isDark = colorScheme === 'dark';
  const styles = createStyles(isDark, workstream?.color || '#03582f');

  useEffect(() => {
    if (id) {
      loadWorkstreamData();
    }
  }, [id]);

  const loadWorkstreamData = async () => {
    if (!id) return;
    
    const workstreams = await TaskManager.getWorkstreams();
    const currentWorkstream = workstreams.find(ws => ws.id === id);
    
    if (currentWorkstream) {
      setWorkstream(currentWorkstream);
      const allTasks = await TaskManager.getAllTasks();
      const workstreamTasks = allTasks.filter(task => task.workstreamId === id);
      setTasks(workstreamTasks);
    }
  };

  const handleTaskComplete = async (taskId: string) => {
    await TaskManager.toggleTaskComplete(taskId);
    loadWorkstreamData();
  };

  const handleTaskDelete = async (taskId: string) => {
    await TaskManager.deleteTask(taskId);
    loadWorkstreamData();
  };

  const handleScheduleForToday = async (taskId: string) => {
    await TaskManager.updateTask(taskId, { scheduledDate: new Date() });
    loadWorkstreamData();
  };

  const handleLinkPress = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open this URL');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open link');
    }
  };

  const handleTaskCreated = async () => {
    loadWorkstreamData();
  };

  if (!workstream) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={isDark ? '#ffffff' : '#111827'} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const completedTasks = tasks.filter(task => task.completed);
  const pendingTasks = tasks.filter(task => !task.completed);
  const completionPercentage = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={isDark ? '#ffffff' : '#111827'} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {workstream.name}
        </Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Workstream Info */}
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <View style={styles.iconContainer}>
                <FolderOpen size={24} color={workstream.color} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.workstreamName}>{workstream.name}</Text>
                <View style={styles.statsRow}>
                  <Text style={styles.taskCount}>
                    {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
                  </Text>
                  <Text style={styles.completionText}>
                    {completionPercentage}% complete
                  </Text>
                </View>
              </View>
            </View>

            {workstream.description && (
              <View style={styles.descriptionSection}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.description}>{workstream.description}</Text>
              </View>
            )}

            {workstream.links && workstream.links.length > 0 && (
              <View style={styles.linksSection}>
                <Text style={styles.sectionTitle}>Links</Text>
                <View style={styles.linksList}>
                  {workstream.links.map((link, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.linkItem}
                      onPress={() => handleLinkPress(link)}
                    >
                      <ExternalLink size={16} color={workstream.color} />
                      <Text style={styles.linkText} numberOfLines={1}>
                        {link}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Progress Bar */}
            <View style={styles.progressSection}>
              <View style={styles.progressBackground}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${completionPercentage}%`,
                      backgroundColor: workstream.color,
                    }
                  ]} 
                />
              </View>
            </View>
          </View>

          {/* Tasks Section */}
          {tasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No tasks yet</Text>
              <Text style={styles.emptyDescription}>
                Add your first task to this workstream
              </Text>
              <TouchableOpacity
                style={[styles.emptyCreateButton, { backgroundColor: workstream.color }]}
                onPress={() => setShowCreateModal(true)}
              >
                <Text style={styles.emptyCreateButtonText}>Add First Task</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {pendingTasks.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>To do ({pendingTasks.length})</Text>
                  <View style={styles.tasksList}>
                    {pendingTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onPress={() => {}}
                        onComplete={() => handleTaskComplete(task.id)}
                        onDelete={() => handleTaskDelete(task.id)}
                        onScheduleForToday={() => handleScheduleForToday(task.id)}
                        showMoveToToday={!task.scheduledDate}
                      />
                    ))}
                  </View>
                </View>
              )}

              {completedTasks.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Completed ({completedTasks.length})</Text>
                  <View style={styles.tasksList}>
                    {completedTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onPress={() => {}}
                        onComplete={() => handleTaskComplete(task.id)}
                        onDelete={() => handleTaskDelete(task.id)}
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
        style={[styles.fab, { backgroundColor: workstream.color }]}
        onPress={() => setShowCreateModal(true)}
      >
        <Plus size={24} color="#ffffff" strokeWidth={2.5} />
      </TouchableOpacity>

      <TaskCreationModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onTaskCreated={handleTaskCreated}
        workstreamId={id}
        workstreamName={workstream.name}
        forceUnscheduled={true}
        forceUnscheduled={true}
      />
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean, accentColor: string) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#0a0a0a' : '#f8fdf9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#333333' : '#e5e7eb',
    gap: 16,
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: isDark ? '#374151' : '#f3f4f6',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: isDark ? '#ffffff' : '#111827',
  },
  addButton: {
    backgroundColor: accentColor,
    borderRadius: 12,
    padding: 12,
    shadowColor: accentColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 120,
  },
  infoCard: {
    backgroundColor: isDark ? '#1f2937' : '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: isDark ? '#374151' : '#e5e7eb',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: isDark ? 0.4 : 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  iconContainer: {
    backgroundColor: isDark ? '#374151' : '#f8fafc',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: accentColor + '20',
  },
  infoContent: {
    flex: 1,
  },
  workstreamName: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: isDark ? '#ffffff' : '#111827',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  taskCount: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: accentColor,
  },
  completionText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Inter-SemiBold',
    color: isDark ? '#9ca3af' : '#6b7280',
  },
  descriptionSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: isDark ? '#ffffff' : '#111827',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#d1d5db' : '#6b7280',
    lineHeight: 24,
  },
  linksSection: {
    marginBottom: 16,
  },
  linksList: {
    gap: 8,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: isDark ? '#374151' : '#f8fafc',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: accentColor + '20',
  },
  linkText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#d1d5db' : '#374151',
  },
  progressSection: {
    marginTop: 8,
  },
  progressBackground: {
    width: '100%',
    height: 8,
    backgroundColor: isDark ? '#374151' : '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  section: {
    marginBottom: 24,
  },
  tasksList: {
    gap: 4,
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
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#9ca3af' : '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyCreateButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: accentColor,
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
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
});