import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, Palette, Plus, Trash2, Link } from 'lucide-react-native';
import { TaskManager } from '@/services/TaskManager';

interface WorkstreamModalProps {
  visible: boolean;
  onClose: () => void;
  onWorkstreamCreated: () => void;
}

const colorOptions = [
  '#03582f', '#3b82f6', '#8b5cf6', '#ffb413', 
  '#ef4444', '#ec4899', '#6366f1', '#10b981'
];

export function WorkstreamModal({ visible, onClose, onWorkstreamCreated }: WorkstreamModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [links, setLinks] = useState<string[]>(['']);
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);
  const [isCreating, setIsCreating] = useState(false);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = createStyles(isDark);

  const resetForm = () => {
    setName('');
    setDescription('');
    setLinks(['']);
    setSelectedColor(colorOptions[0]);
  };

  const addLink = () => {
    setLinks([...links, '']);
  };

  const removeLink = (index: number) => {
    if (links.length > 1) {
      setLinks(links.filter((_, i) => i !== index));
    }
  };

  const updateLink = (index: number, value: string) => {
    const newLinks = [...links];
    newLinks[index] = value;
    setLinks(newLinks);
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a workstream name');
      return;
    }

    setIsCreating(true);

    try {
      const validLinks = links.filter(link => link.trim() !== '');
      await TaskManager.createWorkstream(
        name.trim(),
        description.trim() || undefined,
        selectedColor,
        validLinks
      );

      resetForm();
      onWorkstreamCreated();
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to create workstream');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Workstream</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={isDark ? '#ffffff' : '#374151'} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Workstream Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g., Product Launch, Personal Development"
                placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                maxLength={50}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Description (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe this workstream..."
                placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                multiline
                numberOfLines={3}
                maxLength={200}
              />
            </View>

            <View style={styles.field}>
              <View style={styles.linksHeader}>
                <Text style={styles.label}>Links (Optional)</Text>
                <TouchableOpacity onPress={addLink} style={styles.addLinkButton}>
                  <Plus size={16} color="#03582f" />
                  <Text style={styles.addLinkText}>Add Link</Text>
                </TouchableOpacity>
              </View>
              {links.map((link, index) => (
                <View key={index} style={styles.linkRow}>
                  <View style={styles.linkInputContainer}>
                    <Link size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <TextInput
                      style={styles.linkInput}
                      value={link}
                      onChangeText={(value) => updateLink(index, value)}
                      placeholder="https://example.com"
                      placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                      keyboardType="url"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                  {links.length > 1 && (
                    <TouchableOpacity
                      onPress={() => removeLink(index)}
                      style={styles.removeLinkButton}
                    >
                      <Trash2 size={16} color="#ef4444" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Color Theme</Text>
              <View style={styles.colorGrid}>
                {colorOptions.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      selectedColor === color && styles.colorOptionSelected
                    ]}
                    onPress={() => setSelectedColor(color)}
                  >
                    {selectedColor === color && (
                      <View style={styles.colorSelectedIndicator} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>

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
            disabled={isCreating || !name.trim()}
          >
            <Text style={styles.createButtonText}>
              {isCreating ? 'Creating...' : 'Create Workstream'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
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
    paddingVertical: 16,
    backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#333333' : '#e5e7eb',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: isDark ? '#ffffff' : '#111827',
  },
  closeButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: isDark ? '#374151' : '#f3f4f6',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  form: {
    paddingVertical: 20,
    gap: 24,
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
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: isDark ? '#ffffff' : '#111827',
    borderWidth: 3,
  },
  colorSelectedIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
    borderTopWidth: 1,
    borderTopColor: isDark ? '#333333' : '#e5e7eb',
  },
  linksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: isDark ? '#1f2937' : '#f0f9ff',
  },
  addLinkText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: '#03582f',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  linkInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? '#1f2937' : '#ffffff',
    borderWidth: 1,
    borderColor: isDark ? '#374151' : '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  linkInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#ffffff' : '#111827',
  },
  removeLinkButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: isDark ? '#374151' : '#fef2f2',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: isDark ? '#374151' : '#f3f4f6',
    alignItems: 'center',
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
    backgroundColor: '#03582f',
    alignItems: 'center',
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