import React, { useEffect, useMemo } from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withRepeat,
  Easing,
  interpolate,
} from "react-native-reanimated";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CircleParams {
  centerX: number;
  centerY: number;
  circleRadius: number;
  maxDotSize: number;
}

interface AnimatedDotProps {
  index: number;
  dotCount: number;
  circleParams: CircleParams;
  dotSizes: number[];
  maxOpacity: number;
  minOpacity: number;
  dotColor: string;
  progress: Animated.SharedValue<number>;
}

interface LoaderProps {
  width?: number;
  height?: number;
  dotCount?: number;
  dotSizes?: number[];
  maxOpacity?: number;
  minOpacity?: number;
  dotColor?: string;
  cycleDuration?: number;
}

const AnimatedDot: React.FC<AnimatedDotProps> = ({
  index,
  dotCount,
  circleParams,
  dotSizes,
  maxOpacity,
  minOpacity,
  dotColor,
  progress,
}) => {
  const { centerX, centerY, circleRadius } = circleParams;

  // Pre-calculate position (won't change after render)
  const position = useMemo(() => {
    const angle = (index * 360) / dotCount;
    const radian = (angle * Math.PI) / 180;
    return {
      cx: centerX + circleRadius * Math.cos(radian),
      cy: centerY + circleRadius * Math.sin(radian),
    };
  }, [index, dotCount, centerX, centerY, circleRadius]);

  const animatedProps = useAnimatedProps(() => {
    // Calculate the "distance" from the active position
    const activePosition = progress.value * dotCount;

    // Calculate distance considering the circular nature
    let distance = Math.round(activePosition - index) % dotCount;
    if (distance < 0) distance += dotCount;

    // Use the dot size from the array based on distance
    const dotRadius = dotSizes[distance] / 2;

    // Calculate opacity based on position in the sequence
    const opacity = interpolate(
      distance,
      [0, dotCount - 1],
      [maxOpacity, minOpacity]
    );

    return {
      r: dotRadius,
      fillOpacity: opacity,
    };
  });

  return (
    <AnimatedCircle
      cx={position.cx}
      cy={position.cy}
      fill={dotColor}
      animatedProps={animatedProps}
    />
  );
};

const Loader: React.FC<LoaderProps> = ({
  width = 60,
  height = 60,
  dotCount = 8,
  dotSizes = [12, 10, 9, 8, 7, 6, 5, 4],
  maxOpacity = 1,
  minOpacity = 0.3,
  dotColor = "#FFC107",
  cycleDuration = 2000,
}) => {
  const progress = useSharedValue<number>(0);

  // Use useMemo to avoid recalculating on every render
  const normalizedDotSizes = useMemo((): number[] => {
    const sizes = [...dotSizes];

    if (sizes.length < dotCount) {
      // If fewer sizes than dots, repeat the last size
      const lastSize = sizes[sizes.length - 1] || 8;
      while (sizes.length < dotCount) {
        sizes.push(lastSize);
      }
    } else if (sizes.length > dotCount) {
      // If more sizes than dots, truncate
      sizes.length = dotCount;
    }

    return sizes;
  }, [dotSizes, dotCount]);

  // Calculate circle parameters once
  const circleParams = useMemo((): CircleParams => {
    const centerX = width / 2;
    const centerY = height / 2;
    const maxDotSize = Math.max(...normalizedDotSizes);
    // Give a bit more space around the circle
    const circleRadius = Math.min(width, height) / 2 - maxDotSize * 0.75;

    return { centerX, centerY, circleRadius, maxDotSize };
  }, [width, height, normalizedDotSizes]);

  useEffect(() => {
    // Reset and start animation
    progress.value = 0;
    progress.value = withRepeat(
      withTiming(1, {
        duration: cycleDuration,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    // Cleanup function
    return () => {
      progress.value = 0;
    };
  }, [cycleDuration, progress]);

  return (
    <View
      style={{
        width,
        height,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {Array.from({ length: dotCount }).map((_, index) => (
          <AnimatedDot
            key={index}
            index={index}
            dotCount={dotCount}
            circleParams={circleParams}
            dotSizes={normalizedDotSizes}
            maxOpacity={maxOpacity}
            minOpacity={minOpacity}
            dotColor={dotColor}
            progress={progress}
          />
        ))}
      </Svg>
    </View>
  );
};

export default Loader;
