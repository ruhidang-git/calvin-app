import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface CircularProgressProps {
  percentage: number;
  size: number;
  strokeWidth: number;
  color: string;
  completedTasks: number;
  totalTasks: number;
}

export function CircularProgress({ 
  percentage, 
  size, 
  strokeWidth, 
  color, 
  completedTasks, 
  totalTasks 
}: CircularProgressProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const styles = createStyles(isDark);
  
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  // Inner white circle specifications
  const innerCircleRadius = 23; // 46px diameter = 23px radius

  return (
    <View style={[styles.container, { width: size, height: size + 30 }]}>
      <View style={styles.circleContainer}>
        <Svg width={size} height={size} style={styles.svg}>
          {/* Background circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e0e0e0"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#03582f"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
          {/* Inner white circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={innerCircleRadius}
            fill="#ffffff"
          />
        </Svg>
        <View style={styles.textContainer}>
          <Text style={styles.percentageText}>
            {percentage}%
          </Text>
        </View>
      </View>
      <Text style={styles.taskCountText}>
        {completedTasks} of {totalTasks}
      </Text>
    </View>
  );
}

const createStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    width: 60,
    height: 60,
  },
  svg: {
    position: 'absolute',
  },
  textContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    width: 46,
    height: 46,
    borderRadius: 23,
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: isDark ? '#ffffff' : '#111827',
  },
  taskCountText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: isDark ? '#9ca3af' : '#6b7280',
    fontWeight: '500',
    marginTop: 4,
  },
});