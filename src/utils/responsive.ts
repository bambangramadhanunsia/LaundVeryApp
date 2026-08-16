import { useWindowDimensions } from 'react-native';

export const BREAKPOINTS = {
  small: 360,
  tablet: 600,
} as const;

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();

  const isSmallDevice = width < BREAKPOINTS.small;
  const isTablet = width >= BREAKPOINTS.tablet;
  const isLandscape = width > height;

  const screenPadding = isSmallDevice
    ? 16
    : isTablet
      ? 32
      : 20;

  const contentMaxWidth = isTablet ? 720 : 480;

  return {
    width,
    height,
    isSmallDevice,
    isTablet,
    isLandscape,
    screenPadding,
    contentMaxWidth,
  };
};