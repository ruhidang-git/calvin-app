import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { TaskManager } from '@/services/TaskManager';

interface TaskCreationModalProps {
  visible: boolean;
  onClose: () => void;
  selectedHour?: number | null;
  onTaskCreated: () => void;
  forceUnscheduled?: boolean;
  workstreamId?: string;
  workstreamName?: string;
}

export function TaskCreationModal({ 
  visible,
  onClose,
  selectedHour,
  onTaskCreated,
  forceUnscheduled = false,
  workstreamId,
  workstreamName
}: TaskCreationModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = createStyles(isDark);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (visible) {
      resetForm();
    }
  }, [visible]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a task title');
      return;
    }

    setIsCreating(true);

    try {
      const taskData = {
        title: title.trim(),
        description: description.trim() || undefined,
        completed: false,
        priority: 'medium' as const,
        workstreamId: workstreamId,
        scheduledDate: forceUnscheduled || workstreamId ? undefined : new Date(),
      };

      await TaskManager.createTask(taskData);
      onTaskCreated();
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to create task');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text style={styles.title}>
                {workstreamId ? 'Add Task' : 'Create New Task'}
              </Text>
              {workstreamName && (
                <Text style={styles.subtitle}>to {workstreamName}</Text>
              )}
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={isDark ? '#ffffff' : '#374151'} />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.label}>Task Title</Text>
                <TextInput
                  style={styles.input}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Enter task title..."
                  placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                  maxLength={100}
                  autoFocus
                />
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              disabled={isCreating}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.createButton, isCreating && styles.createButtonDisabled]}
              onPress={handleCreate}
              disabled={isCreating || !title.trim()}
            >
              <Text style={styles.createButtonText}>
                {isCreating ? 'Creating...' : (workstreamId ? 'Add Task' : 'Create Task')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (isDark: boolean) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 60,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: isDark ? '#0a0a0a' : '#f8fdf9',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#333333' : '#e5e7eb',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: isDark ? '#ffffff' : '#111827',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#9ca3af' : '#6b7280',
    marginTop: 2,
  },
  closeButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: isDark ? '#374151' : '#f3f4f6',
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  form: {
    gap: 16,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: isDark ? '#ffffff' : '#111827',
  },
  input: {
    backgroundColor: isDark ? '#1f2937' : '#ffffff',
    borderWidth: 1,
    borderColor: isDark ? '#374151' : '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#ffffff' : '#111827',
    minHeight: 48,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
    borderTopWidth: 1,
    borderTopColor: isDark ? '#333333' : '#e5e7eb',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: isDark ? '#374151' : '#f3f4f6',
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: isDark ? '#d1d5db' : '#374151',
  },
  createButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#ffb413',
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  createButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: '#ffffff',
  },
});