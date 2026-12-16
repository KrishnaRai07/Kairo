import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import {
  Check,
  RotateCw,
  X,
  ChevronUp,
  ChevronDown,
  Pencil,
  History,
  Trash2,
  Calendar,
  Target,
  HeartHandshake,
} from 'lucide-react-native';
import { Task, TaskStatus } from '../types/task';
import { formatTime, formatDuration, formatDate } from '../utils/dateUtils';
import { useTheme } from '../theme/ThemeContext';
import { Theme } from '../theme/theme';

interface Props {
  task: Task;
  onComplete: (task: Task) => void;
  onSkip: (task: Task) => void;
  onReschedule: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onRequestDelete?: (task: Task) => void;
  onEdit?: (task: Task) => void;
  onViewHistory: (task: Task) => void;
  timeFormat?: '12h' | '24h';
}

export const TaskCard: React.FC<Props> = ({
  task,
  onComplete,
  onSkip,
  onReschedule,
  onDelete,
  onRequestDelete,
  onEdit,
  onViewHistory,
  timeFormat = '12h',
}) => {
  const { theme, isDark } = useTheme();
  const styles = useMemo(() => getStyles(theme, isDark), [theme, isDark]);
  const [isExpanded, setIsExpanded] = useState(false);

  const isTerminal = task.status === 'completed' || task.status === 'skipped';
  const isMissed = task.status === 'missed';
  const isInProgress = task.status === 'in_progress';

  const durationStr = formatDuration(task.startTime, task.endTime);
  const timeBoundary = `${formatTime(task.startTime, timeFormat)} – ${formatTime(task.endTime, timeFormat)} · ${durationStr}`;

  const handleDeletePress = () => {
    if (onRequestDelete) {
      onRequestDelete(task);
    } else {
      onDelete(task.id);
    }
  };

  const renderBadge = (status: TaskStatus) => {
    switch (status) {
      case 'in_progress':
        return (
          <View style={[styles.badge, styles.badgeActive]}>
            <View style={styles.pulseDot} />
            <Text style={[styles.badgeText, styles.badgeActiveText]}>Active</Text>
          </View>
        );
      case 'upcoming':
        return (
          <View style={[styles.badge, styles.badgeUpcoming]}>
            <Text style={[styles.badgeText, styles.badgeUpcomingText]}>Upcoming</Text>
          </View>
        );
      case 'missed':
        return (
          <View style={[styles.badge, styles.badgeMissed]}>
            <Text style={[styles.badgeText, styles.badgeMissedText]}>Overdue</Text>
          </View>
        );
      case 'completed':
        return (
          <View style={[styles.badge, styles.badgeCompleted]}>
            <Text style={[styles.badgeText, styles.badgeCompletedText]}>✓ Done</Text>
          </View>
        );
      case 'skipped':
        return (
          <View style={[styles.badge, styles.badgeSkipped]}>
            <Text style={[styles.badgeText, styles.badgeSkippedText]}>Skipped</Text>
          </View>
        );
    }
  };

  const getPriorityDotColor = () => {
    if (task.priority === 'high') return theme.colors.priority.high;
    if (task.priority === 'low') return theme.colors.priority.low;
    return theme.colors.priority.medium;
  };

  return (
    <View style={[styles.card, isInProgress && styles.cardActive, isMissed && styles.cardMissed]}>
      {/* Clean Top Header: Priority dot, Monospaced Time Boundary, Optional Goal Day, and Status Badge */}
      <View style={styles.cardHeader}>
        <View style={styles.timeCluster}>
          <View style={[styles.priorityDot, { backgroundColor: getPriorityDotColor() }]} />
          <Text style={styles.monospacedTimeText}>{timeBoundary}</Text>
          {task.goalId && (
            <View style={styles.goalBadge}>
              <Text style={styles.goalBadgeText}>Day {task.goalDayNumber}</Text>
            </View>
          )}
        </View>
        <View style={styles.headerRight}>{renderBadge(task.status)}</View>
      </View>

      {/* Title & Optional Compact Description */}
      <View style={styles.contentSection}>
        <Text style={[styles.title, isTerminal && styles.titleMuted]}>{task.title}</Text>
        {task.description ? (
          <Text style={styles.description} numberOfLines={isExpanded ? undefined : 1}>
            {task.description}
          </Text>
        ) : null}
      </View>

      {/* Subtle Single-Line Status Meta */}
      {isMissed && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 }}>
          <HeartHandshake size={13} color={theme.colors.status.missed} strokeWidth={2} />
          <Text style={[styles.missedHintText, { marginBottom: 0 }]}>
            Missed schedule · Done Late or Reschedule anytime
          </Text>
        </View>
      )}
      {task.status === 'completed' && task.completedAt && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 }}>
          <Check size={13} color={theme.colors.status.completed} strokeWidth={2.4} />
          <Text style={[styles.completedHintText, { marginBottom: 0 }]}>
            Completed at {formatTime(task.completedAt, timeFormat)}
          </Text>
        </View>
      )}

      {/* Expanded Details Section */}
      {isExpanded && (
        <View style={styles.detailsExpansion}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Calendar size={12} color={theme.colors.textMuted} strokeWidth={2} />
            <Text style={styles.detailRowText}>{formatDate(new Date(task.startTime))} · Priority: {task.priority.toUpperCase()}</Text>
          </View>
          {task.updatedAt && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Pencil size={12} color={theme.colors.textMuted} strokeWidth={2} />
              <Text style={styles.detailRowText}>Updated {formatTime(task.updatedAt, timeFormat)}</Text>
            </View>
          )}
          {task.goalId && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Target size={12} color={theme.colors.primary} strokeWidth={2} />
              <Text style={styles.detailRowText}>Goal Milestone: Day {task.goalDayNumber}</Text>
            </View>
          )}
        </View>
      )}

      {/* Primary Action Row */}
      <View style={styles.primaryActionRow}>
        {!isTerminal ? (
          <>
            <TouchableOpacity
              style={[styles.primaryActionBtn, styles.completeBtn, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }]}
              onPress={() => onComplete(task)}
              activeOpacity={0.8}
            >
              <Check size={14} color={styles.completeBtnText.color} strokeWidth={2.5} />
              <Text style={styles.completeBtnText} numberOfLines={1}>
                {isMissed ? 'Done Late' : 'Done'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.primaryActionBtn, styles.rescheduleBtn, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }]}
              onPress={() => onReschedule(task)}
              activeOpacity={0.8}
            >
              <RotateCw size={13} color={styles.rescheduleBtnText.color} strokeWidth={2.2} />
              <Text style={styles.rescheduleBtnText} numberOfLines={1}>
                Reschedule
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.primaryActionBtn, styles.skipBtn, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }]}
              onPress={() => onSkip(task)}
              activeOpacity={0.8}
            >
              <X size={13} color={styles.skipBtnText.color} strokeWidth={2.2} />
              <Text style={styles.skipBtnText} numberOfLines={1}>
                Skip
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={[styles.primaryActionBtn, styles.rescheduleBtn, { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }]}
            onPress={() => onReschedule(task)}
            activeOpacity={0.8}
          >
            <RotateCw size={13} color={styles.rescheduleBtnText.color} strokeWidth={2.2} />
            <Text style={styles.rescheduleBtnText} numberOfLines={1}>
              Re-run / Reschedule
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Clean Ghost Utility Footer */}
      <View style={styles.utilityFooter}>
        <TouchableOpacity
          onPress={() => setIsExpanded(!isExpanded)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
        >
          {isExpanded ? (
            <ChevronUp size={14} color={theme.colors.textMuted} strokeWidth={2} />
          ) : (
            <ChevronDown size={14} color={theme.colors.textMuted} strokeWidth={2} />
          )}
          <Text style={styles.utilityText}>
            {isExpanded ? 'Less' : 'More'}
          </Text>
        </TouchableOpacity>

        <View style={styles.utilityActionsRight}>
          {onEdit && !isTerminal && (
            <TouchableOpacity
              onPress={() => onEdit(task)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
            >
              <Pencil size={13} color={theme.colors.textMuted} strokeWidth={2} />
              <Text style={styles.utilityText}>Edit</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => onViewHistory(task)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
          >
            <History size={13} color={theme.colors.textMuted} strokeWidth={2} />
            <Text style={styles.utilityText}>Log</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleDeletePress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Trash2 size={14} color={theme.colors.textMuted} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const getStyles = (theme: Theme, isDark: boolean) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: 13,
      marginHorizontal: theme.spacing.base,
      marginBottom: 10,
      borderWidth: 1.2,
      borderColor: isDark ? 'rgba(56, 189, 248, 0.38)' : 'rgba(2, 132, 199, 0.30)',
      shadowColor: isDark ? '#38BDF8' : '#0284C7',
      shadowOffset: { width: 0, height: 2.5 },
      shadowOpacity: isDark ? 0.28 : 0.16,
      shadowRadius: 8,
      elevation: 4,
    },
    cardActive: {
      borderColor: isDark ? '#38BDF8' : theme.colors.primary,
      borderLeftWidth: 3.5,
      borderLeftColor: isDark ? '#38BDF8' : theme.colors.primary,
      backgroundColor: isDark ? '#161F30' : theme.colors.status.inProgressBg,
      shadowColor: isDark ? '#38BDF8' : theme.colors.primary,
      shadowOpacity: isDark ? 0.45 : 0.25,
      shadowRadius: 10,
      elevation: 6,
    },
    cardMissed: {
      borderColor: theme.colors.status.missedBorder,
      borderLeftWidth: 3.5,
      borderLeftColor: theme.colors.status.missed,
      backgroundColor: isDark ? 'rgba(245, 158, 11, 0.04)' : theme.colors.status.missedBg,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },
    timeCluster: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flex: 1,
    },
    priorityDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
    },
    monospacedTimeText: {
      fontSize: 13,
      fontWeight: '600',
      color: isDark ? '#CBD5E1' : theme.colors.textSecondary,
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    goalBadge: {
      backgroundColor: isDark ? 'rgba(168, 85, 247, 0.2)' : '#F3E8FF',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: theme.radius.xs,
    },
    goalBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: isDark ? '#C084FC' : '#7E22CE',
    },
    headerRight: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: theme.radius.full,
    },
    badgeActive: {
      backgroundColor: 'rgba(56, 189, 248, 0.15)',
    },
    badgeUpcoming: {
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(0, 0, 0, 0.05)',
    },
    badgeMissed: {
      backgroundColor: 'rgba(245, 158, 11, 0.15)',
    },
    badgeCompleted: {
      backgroundColor: 'rgba(16, 185, 129, 0.15)',
    },
    badgeSkipped: {
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
    },
    pulseDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#38BDF8',
      marginRight: 4,
    },
    badgeText: {
      fontSize: 11,
      fontWeight: '700',
    },
    badgeActiveText: {
      color: '#38BDF8',
    },
    badgeUpcomingText: {
      color: theme.colors.textSecondary,
    },
    badgeMissedText: {
      color: '#F59E0B',
    },
    badgeCompletedText: {
      color: '#10B981',
    },
    badgeSkippedText: {
      color: theme.colors.textMuted,
    },
    contentSection: {
      marginBottom: 8,
    },
    title: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      lineHeight: 22,
    },
    titleMuted: {
      color: theme.colors.textMuted,
      textDecorationLine: 'line-through',
    },
    description: {
      fontSize: 13.5,
      color: theme.colors.textSecondary,
      marginTop: 2,
      lineHeight: 18,
    },
    missedHintText: {
      fontSize: 12,
      color: '#F59E0B',
      marginBottom: 8,
      fontWeight: '600',
    },
    completedHintText: {
      fontSize: 12,
      color: '#10B981',
      marginBottom: 8,
      fontWeight: '600',
    },
    detailsExpansion: {
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: theme.radius.sm,
      padding: 8,
      marginBottom: 8,
      gap: 3,
    },
    detailRowText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    primaryActionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    primaryActionBtn: {
      paddingVertical: 9,
      paddingHorizontal: 8,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    completeBtn: {
      backgroundColor: '#10B981',
      flex: 1.3,
    },
    completeBtnText: {
      fontSize: 13,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    rescheduleBtn: {
      backgroundColor: theme.colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      flex: 1.3,
    },
    rescheduleBtnText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    skipBtn: {
      backgroundColor: theme.colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      flex: 0.9,
    },
    skipBtnText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    utilityFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 8,
      paddingTop: 7,
      borderTopWidth: 1,
      borderTopColor: isDark ? 'rgba(255, 255, 255, 0.05)' : theme.colors.borderSubtle,
    },
    utilityActionsRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    utilityText: {
      fontSize: 12,
      color: theme.colors.textMuted,
      fontWeight: '600',
    },
    utilityDeleteText: {
      fontSize: 12,
    },
  });
