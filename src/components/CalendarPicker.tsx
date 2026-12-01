import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { weekdays } from '../constants';
import { styles } from '../styles';
import { dateKey } from '../utils/dates';

type CalendarPickerProps = {
  selectedDate: Date;
  onSelect: (date: Date) => void;
};

export function CalendarPicker({ selectedDate, onSelect }: CalendarPickerProps) {
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
  );
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const leadingDays = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((leadingDays + daysInMonth) / 7) * 7;
  const selectedKey = dateKey(selectedDate);
  const todayKey = dateKey(new Date());

  return (
    <View style={styles.calendar}>
      <View style={styles.calendarHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          onPress={() => setVisibleMonth(new Date(year, month - 1, 1))}
          style={styles.calendarMonthButton}
        >
          <Text style={styles.calendarMonthArrow}>‹</Text>
        </Pressable>
        <Text style={styles.calendarMonthTitle}>
          {visibleMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          onPress={() => setVisibleMonth(new Date(year, month + 1, 1))}
          style={styles.calendarMonthButton}
        >
          <Text style={styles.calendarMonthArrow}>›</Text>
        </Pressable>
      </View>
      <View style={styles.calendarGrid}>
        {weekdays.map((weekday) => (
          <View key={weekday} style={styles.calendarWeekday}>
            <Text style={styles.calendarWeekdayText}>{weekday}</Text>
          </View>
        ))}
        {Array.from({ length: cellCount }, (_, index) => {
          const day = index - leadingDays + 1;
          if (day < 1 || day > daysInMonth) {
            return <View key={`empty-${index}`} style={styles.calendarDayCell} />;
          }

          const date = new Date(year, month, day);
          const key = dateKey(date);
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;

          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`Select ${date.toLocaleDateString()}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(date)}
              style={[
                styles.calendarDayCell,
                isToday && styles.calendarTodayCell,
                isSelected && styles.calendarSelectedCell,
              ]}
            >
              <Text
                style={[
                  styles.calendarDayText,
                  isSelected && styles.calendarSelectedDayText,
                ]}
              >
                {day}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
