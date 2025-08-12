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
import { Plus, FolderOpen } from 'lucide-react-native';
import { TaskManager } from '@/services/TaskManager';
import { Task, Workstream } from '@/types/Task';
import { WorkstreamCard } from '@/components/WorkstreamCard';
import { WorkstreamModal } from '@/components/WorkstreamModal';

export default function WorkstreamsScreen() {
  const [workstreams, setWorkstreams] = useState<Workstream[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const colorScheme = useColorScheme();

  const isDark = colorScheme === 'dark';
  const styles = createStyles(isDark);

  // Load data on component mount
  useEffect(() => {
    loadWorkstreams();
  }, []);

  // Refresh data when tab gains focus
  useFocusEffect(
    React.useCallback(() => {
      loadWorkstreams();
    }, [])
  );

  const loadWorkstreams = async () => {
    const data = await TaskManager.getWorkstreams();
    setWorkstreams(data);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Workstreams</Text>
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
          {workstreams.length === 0 ? (
            <View style={styles.emptyState}>
              <FolderOpen size={64} color={isDark ? '#6b7280' : '#9ca3af'} />
              <Text style={styles.emptyTitle}>No workstreams yet</Text>
              <Text style={styles.emptyDescription}>
                Create your first workstream to organize related tasks
              </Text>
              <TouchableOpacity
                style={styles.emptyCreateButton}
                onPress={() => setShowCreateModal(true)}
              >
                <Text style={styles.emptyCreateButtonText}>Create Workstream</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.workstreamsList}>
              {workstreams.map((workstream) => (
                <WorkstreamCard
                  key={workstream.id}
                  workstream={workstream}
                  onEdit={() => {}}
                  onDelete={(id) => TaskManager.deleteWorkstream(id).then(loadWorkstreams)}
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

      <WorkstreamModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onWorkstreamCreated={loadWorkstreams}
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
  },
  scrollView: {
    flex: 1,
  },
  content: {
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
  workstreamsList: {
    gap: 4,
  },
  rightSection: {
    alignItems: 'center',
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