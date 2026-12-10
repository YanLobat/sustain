import React, { useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { getTodayKey } from '@/hooks/useStreak';
import { S } from '@/i18n';

const WEEKS = 10;
const DAYS = 7;

interface ActivityGridProps {
  /** "YYYY-MM-DD" days with at least one completed break. */
  activeDays: string[];
  locked: boolean;
  onLockedPress: () => void;
}

/** GitHub-style weekly activity grid, backed by the local completed-session log. */
export function ActivityGrid({ activeDays, locked, onLockedPress }: ActivityGridProps) {
  const dates = useMemo(() => new Set(activeDays), [activeDays]);

  const columns = useMemo(() => {
    const today = new Date();
    const cells: { key: string; active: boolean; isToday: boolean }[][] = [];
    // Start from (WEEKS * DAYS - 1) days ago, walk forward.
    const start = new Date(today);
    start.setDate(start.getDate() - (WEEKS * DAYS - 1));

    for (let w = 0; w < WEEKS; w++) {
      const week: { key: string; active: boolean; isToday: boolean }[] = [];
      for (let d = 0; d < DAYS; d++) {
        const date = new Date(start);
        date.setDate(date.getDate() + w * DAYS + d);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        week.push({ key, active: dates.has(key), isToday: key === getTodayKey() });
      }
      cells.push(week);
    }
    return cells;
  }, [dates]);

  const totalDays = dates.size;

  return (
    <View className="mb-8">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-muted text-xs uppercase tracking-wider pr-1 font-mono">
          {S.streak.title}
        </Text>
        {locked && (
          <View className="bg-neon-amber/20 rounded-full px-2 py-0.5">
            <Text className="text-neon-amber text-[10px] font-bold uppercase tracking-wider">
              Pro
            </Text>
          </View>
        )}
      </View>

      <Pressable
        onPress={locked ? onLockedPress : undefined}
        className="bg-surface-overlay rounded-2xl p-4"
      >
        <View style={{ opacity: locked ? 0.35 : 1 }}>
          <View className="flex-row justify-between mb-3">
            <Text className="text-white text-sm font-bold">
              {S.streak.activeDays(totalDays)}
            </Text>
            <Text className="text-muted text-xs font-mono">{S.streak.lastWeeks(WEEKS)}</Text>
          </View>

          <View className="flex-row gap-1">
            {columns.map((week, wi) => (
              <View key={wi} className="gap-1">
                {week.map((cell) => (
                  <View
                    key={cell.key}
                    className="w-3 h-3 rounded-[3px]"
                    style={{
                      backgroundColor: cell.active
                        ? '#00FF88'
                        : 'rgba(255,255,255,0.06)',
                      borderWidth: cell.isToday ? 1 : 0,
                      borderColor: '#00FF88',
                    }}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>

        {locked && (
          <View className="absolute inset-0 items-center justify-center">
            <FontAwesome name="lock" size={18} color="#8B93A7" />
            <Text className="text-muted text-xs font-mono mt-2">
              {S.streak.unlock}
            </Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}
