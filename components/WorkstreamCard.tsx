import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { router } from 'expo-router';
import { FolderOpen, MoveVertical as MoreVertical, Trash2 } from 'lucide-react-native';
import { Workstream } from '@/types/Task';

interface WorkstreamCardProps {
  workstream: Workstream;
  onEdit: () => void;
  onDelete: (id: string) => void;
}

export function WorkstreamCard({ workstream, onEdit, onDelete }: WorkstreamCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = createStyles(isDark, workstream.color);

  const completionPercentage = workstream.taskCount > 0 
    ? Math.round((workstream.completedTasks / workstream.taskCount) * 100)
    : 0;

  const handlePress = () => {
    router.push(`/workstream/${workstream.id}`);
  };

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <FolderOpen size={24} color={workstream.color} />
          </View>
          <View style={styles.workstreamInfo}>
            <Text style={styles.title} numberOfLines={1}>
              {workstream.name}
            </Text>
            {workstream.description && (
              <Text style={styles.description} numberOfLines={2}>
                {workstream.description}
              </Text>
            )}
          </View>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => onDelete(workstream.id)}
          >
            <Trash2 size={16} color="#999999" />
          </TouchableOpacity>
        </View>

        <View style={styles.stats}>
          <View style={styles.taskCount}>
            <Text style={styles.taskCountNumber}>{workstream.taskCount}</Text>
            <Text style={styles.taskCountLabel}>
              {workstream.taskCount === 1 ? 'task' : 'tasks'}
            </Text>
          </View>
          
          <View style={styles.progressContainer}>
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
            <Text style={styles.progressText}>{completionPercentage}%</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (isDark: boolean, accentColor: string) => StyleSheet.create({
  container: {
    backgroundColor: isDark ? '#1f2937' : '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: isDark ? '#374151' : '#e5e7eb',
    shadowColor: isDark ? '#000000' : '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: isDark ? 0.4 : 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  content: {
    padding: 20,
  },
  header: {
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
  workstreamInfo: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: isDark ? '#ffffff' : '#111827',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#d1d5db' : '#6b7280',
    lineHeight: 20,
  },
  deleteButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: isDark ? '#374151' : '#f3f4f6',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskCount: {
    alignItems: 'center',
  },
  taskCountNumber: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: accentColor,
  },
  taskCountLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#9ca3af' : '#6b7280',
    fontWeight: '500',
    marginTop: 2,
  },
  progressContainer: {
    flex: 1,
    marginLeft: 20,
    alignItems: 'flex-end',
  },
  progressBackground: {
    width: '100%',
    height: 8,
    backgroundColor: isDark ? '#374151' : '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: isDark ? '#d1d5db' : '#374151',
  },
});