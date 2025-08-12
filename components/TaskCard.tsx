import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { Check, Square, Trash2, Calendar, Clock } from 'lucide-react-native';
import { Task } from '@/types/Task';

interface TaskCardProps {
  task: Task;
  onPress: () => void;
  onComplete: () => void;
  onDelete: () => void;
  onScheduleForToday?: () => void;
  showScheduleAction?: boolean;
  showMoveToToday?: boolean;
  hideCheckbox?: boolean;
  showDeleteButton?: boolean;
}
export default function TaskCard({ task, onPress, onComplete, onDelete, onScheduleForToday, showScheduleAction, showMoveToToday, hideCheckbox, showDeleteButton }: TaskCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = createStyles(isDark);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.container, task.completed && styles.completedContainer]} 
      onPress={onPress}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onComplete} style={styles.checkbox}>
            {task.completed ? (
              <View style={styles.checkedBox}>
                <Check size={10} color="#ffffff" strokeWidth={3} />
              </View>
            ) : (
              <View style={styles.uncheckedBox}>
                <Square size={14} color={isDark ? '#9ca3af' : '#6b7280'} strokeWidth={1.5} />
              </View>
            )}
          </TouchableOpacity>
          
          <View style={styles.taskInfo}>
            <Text style={[styles.title, task.completed && styles.completedTitle]} numberOfLines={2}>
              {task.title}
            </Text>
            {task.description && (
              <Text style={[styles.description, task.completed && styles.completedText]}>
                {task.description}
              </Text>
            )}
          </View>

          <View style={styles.actions}>
            {showMoveToToday && !task.completed && onScheduleForToday && (
              <TouchableOpacity onPress={onScheduleForToday} style={styles.moveToTodayButton}>
                <Text style={styles.moveToTodayText}>Move to Today</Text>
              </TouchableOpacity>
            )}
            {(showMoveToToday || showDeleteButton) && !task.completed && (
              <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
                <Trash2 size={16} color="#666666" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          {task.estimatedMinutes && (
            <View style={styles.estimateInfo}>
              <Clock size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
              <Text style={styles.estimateText}>{task.estimatedMinutes}min</Text>
            </View>
          )}
          {showScheduleAction && onScheduleForToday && (
            <TouchableOpacity onPress={onScheduleForToday} style={styles.scheduleButton}>
              <Calendar size={14} color="#03582f" />
              <Text style={styles.scheduleButtonText}>Schedule</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    backgroundColor: isDark ? '#1f2937' : '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: isDark ? '#374151' : '#e5e7eb',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: isDark ? 0.4 : 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  completedContainer: {
    // Keep same background as regular tasks, just modify text styling
  },
  content: {
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
    gap: 12,
  },
  checkbox: {
    // Remove marginTop for proper alignment
  },
  checkedBox: {
    width: 18,
    height: 18,
    backgroundColor: '#03582f',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#03582f',
  },
  uncheckedBox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskInfo: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Inter-SemiBold',
    color: isDark ? '#ffffff' : '#111827',
    lineHeight: 16,
    marginBottom: 0,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: '#666666',
  },
  description: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#d1d5db' : '#6b7280',
    lineHeight: 14,
  },
  completedText: {
    color: '#666666',
    textDecorationLine: 'line-through',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  moveToTodayButton: {
    // No background styling for clean text appearance
  },
  moveToTodayText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: '#ffb413',
  },
  deleteButton: {
    padding: 3,
    borderRadius: 3,
    backgroundColor: isDark ? '#374151' : '#f3f4f6',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // Removed marginTop for proper center alignment
  },
  estimateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  estimateText: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#9ca3af' : '#6b7280',
    fontWeight: '500',
  },
  scheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: isDark ? '#4d3e1a' : '#fff4e6',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 3,
  },
  scheduleButtonText: {
    fontSize: 10,
    fontFamily: 'Inter-SemiBold',
    color: '#03582f',
    fontWeight: '600',
  },
});