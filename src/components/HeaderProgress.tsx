import React, { useMemo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { Calendar, ChevronLeft, ChevronRight, ChevronDown, Check, Zap, Clock, AlertTriangle, X } from 'lucide-react-native';
import { DayProgressSummary } from '../types/task';
import { formatDate, isToday, addDays } from '../utils/dateUtils';
import { useTheme } from '../theme/ThemeContext';
import { Theme } from '../theme/theme';

interface Props {
  selectedDate: Date;
  onDateChange: (newDate: Date) => void;
  onOpenCalendar?: () => void;
  summary: DayProgressSummary;
}

export const HeaderProgress: React.FC<Props> = ({
  selectedDate,
  onDateChange,
  onOpenCalendar,
  summary,
}) => {
  const { theme, isDark } = useTheme();
  const styles = useMemo(() => getStyles(theme, isDark), [theme, isDark]);
  const percent = Math.round(summary.completionRate * 100);

  return (
    <View style={styles.container}>
      {/* Date Navigation Row */}
      <View style={styles.dateRow}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => onDateChange(addDays(selectedDate, -1))}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={18} color={theme.colors.textSecondary} strokeWidth={2.2} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dateCenter}
          onPress={onOpenCalendar || (() => onDateChange(new Date()))}
          activeOpacity={0.7}
        >
          <Calendar size={16} color={theme.colors.primary} strokeWidth={2} style={{ marginRight: 6 }} />
          <Text style={styles.dateText}>{formatDate(selectedDate)}</Text>
          <ChevronDown size={15} color={theme.colors.textMuted} strokeWidth={2} style={{ marginLeft: 4 }} />
          {isToday(selectedDate) && (
            <View style={styles.todayPill}>
              <Text style={styles.todayText}>Today</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navButton}
          onPress={() => onDateChange(addDays(selectedDate, 1))}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronRight size={18} color={theme.colors.textSecondary} strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      {/* Progress & Momentum Section */}
      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>DAILY MOMENTUM</Text>
          <Text style={styles.progressPercent}>
            {summary.total > 0
              ? `${summary.completed}/${summary.total} Done • ${percent}%`
              : '0 planned'}
          </Text>
        </View>

        {/* Slim Momentum Bar */}
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${Math.min(100, Math.max(0, percent))}%` },
            ]}
          />
        </View>

        {/* Airy Pill Stats (Clean single-line flow, only non-zero or crisp pills) */}
        <View style={styles.pillsRow}>
          <View style={[styles.miniPill, { backgroundColor: theme.colors.status.completedBg, flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
            <Check size={12} color={theme.colors.status.completed} strokeWidth={2.5} />
            <Text style={[styles.miniPillText, { color: theme.colors.status.completed }]}>
              {summary.completed} Done
            </Text>
          </View>

          {summary.inProgress > 0 && (
            <View style={[styles.miniPill, { backgroundColor: theme.colors.status.inProgressBg, flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
              <Zap size={12} color={theme.colors.status.inProgress} strokeWidth={2.5} />
              <Text style={[styles.miniPillText, { color: theme.colors.status.inProgress }]}>
                {summary.inProgress} Active
              </Text>
            </View>
          )}

          <View style={[styles.miniPill, { backgroundColor: theme.colors.surfaceSecondary, flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
            <Clock size={12} color={theme.colors.textSecondary} strokeWidth={2.2} />
            <Text style={[styles.miniPillText, { color: theme.colors.textSecondary }]}>
              {summary.upcoming} Queue
            </Text>
          </View>

          {summary.missed > 0 && (
            <View style={[styles.miniPill, { backgroundColor: theme.colors.status.missedBg, flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
              <AlertTriangle size={12} color={theme.colors.status.missed} strokeWidth={2.2} />
              <Text style={[styles.miniPillText, { color: theme.colors.status.missed }]}>
                {summary.missed} Overdue
              </Text>
            </View>
          )}

          {summary.skipped > 0 && (
            <View style={[styles.miniPill, { backgroundColor: theme.colors.surfaceSecondary, flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
              <X size={12} color={theme.colors.textMuted} strokeWidth={2.2} />
              <Text style={[styles.miniPillText, { color: theme.colors.textMuted }]}>
                {summary.skipped}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const getStyles = (theme: Theme, isDark: boolean) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.colors.surface,
      paddingHorizontal: theme.spacing.base,
      paddingTop: 8,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderSubtle,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    navButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    navButtonText: {
      fontSize: 18,
      color: theme.colors.textSecondary,
      fontWeight: '600',
      marginTop: -2,
    },
    dateCenter: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 3,
      paddingHorizontal: 8,
      borderRadius: theme.radius.md,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)',
    },
    calendarIcon: {
      fontSize: 15,
      marginRight: 6,
    },
    dateText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    dropdownChevron: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginLeft: 4,
    },
    todayPill: {
      marginLeft: 6,
      backgroundColor: theme.colors.primaryTint,
      paddingHorizontal: 7,
      paddingVertical: 2.5,
      borderRadius: theme.radius.full,
    },
    todayText: {
      fontSize: 11,
      color: theme.colors.primary,
      fontWeight: '800',
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    progressSection: {
      marginTop: 2,
    },
    progressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    progressLabel: {
      fontSize: 10.5,
      fontWeight: '800',
      color: theme.colors.textMuted,
      letterSpacing: 0.6,
    },
    progressPercent: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.primary,
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    progressBarTrack: {
      height: 6,
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: theme.radius.full,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.full,
    },
    pillsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 8,
    },
    miniPill: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: theme.radius.full,
      alignItems: 'center',
      justifyContent: 'center',
    },
    miniPillText: {
      fontSize: 12,
      fontWeight: '700',
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
  });
