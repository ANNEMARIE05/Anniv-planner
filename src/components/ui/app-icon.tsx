import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

export type IconName =
  | 'home'
  | 'calendar'
  | 'people'
  | 'sparkles'
  | 'settings'
  | 'add'
  | 'back'
  | 'search'
  | 'share'
  | 'copy'
  | 'star'
  | 'chevron-left'
  | 'chevron-right'
  | 'logout'
  | 'edit'
  | 'user'
  | 'mail'
  | 'lock'
  | 'eye'
  | 'eye-off'
  | 'camera'
  | 'image'
  | 'heart'
  | 'gift'
  | 'link'
  | 'check'
  | 'x'
  | 'bell'
  | 'users'
  | 'cake'
  | 'balloon'
  | 'hat'
  | 'message'
  | 'clock'
  | 'send'
  | 'smile'
  | 'paperclip'
  | 'mic'
  | 'play'
  | 'pause';

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Icônes vectorielles SVG (tracé fin style Feather) —
 * rendu garanti sur iOS, Android et Web sans dépendance aux polices d’icônes.
 */
export function AppIcon({
  name,
  size = 20,
  color = '#141417',
  strokeWidth = 1.9,
  style,
}: Props) {
  const strokeProps = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  const renderGlyph = () => {
    switch (name) {
      case 'home':
        return (
          <>
            <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" {...strokeProps} />
            <Polyline points="9 21 9 13 15 13 15 21" {...strokeProps} />
          </>
        );

      case 'calendar':
        return (
          <>
            <Rect x={3} y={4.5} width={18} height={16.5} rx={2} {...strokeProps} />
            <Line x1={16} y1={2.5} x2={16} y2={6.5} {...strokeProps} />
            <Line x1={8} y1={2.5} x2={8} y2={6.5} {...strokeProps} />
            <Line x1={3} y1={10} x2={21} y2={10} {...strokeProps} />
          </>
        );

      case 'people':
      case 'users':
        return (
          <>
            <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" {...strokeProps} />
            <Circle cx={9} cy={7} r={3.5} {...strokeProps} />
            <Path d="M22 21v-2a4 4 0 0 0-3-3.87" {...strokeProps} />
            <Path d="M16 3.5a3.5 3.5 0 0 1 0 6.8" {...strokeProps} />
          </>
        );

      case 'sparkles':
        return (
          <>
            <Path
              d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"
              {...strokeProps}
            />
            <Line x1={19} y1={3} x2={19} y2={6} {...strokeProps} />
            <Line x1={17.5} y1={4.5} x2={20.5} y2={4.5} {...strokeProps} />
            <Line x1={5} y1={18} x2={5} y2={20} {...strokeProps} />
            <Line x1={4} y1={19} x2={6} y2={19} {...strokeProps} />
          </>
        );

      case 'settings':
        return (
          <>
            <Circle cx={12} cy={12} r={3} {...strokeProps} />
            <Path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
              {...strokeProps}
            />
          </>
        );

      case 'add':
        return (
          <>
            <Line x1={12} y1={5} x2={12} y2={19} {...strokeProps} />
            <Line x1={5} y1={12} x2={19} y2={12} {...strokeProps} />
          </>
        );

      case 'back':
      case 'chevron-left':
        return <Polyline points="15 18 9 12 15 6" {...strokeProps} />;

      case 'chevron-right':
        return <Polyline points="9 18 15 12 9 6" {...strokeProps} />;

      case 'search':
        return (
          <>
            <Circle cx={11} cy={11} r={7} {...strokeProps} />
            <Line x1={20} y1={20} x2={16.2} y2={16.2} {...strokeProps} />
          </>
        );

      case 'share':
        return (
          <>
            <Circle cx={18} cy={5} r={2.5} {...strokeProps} />
            <Circle cx={6} cy={12} r={2.5} {...strokeProps} />
            <Circle cx={18} cy={19} r={2.5} {...strokeProps} />
            <Line x1={8.3} y1={13.3} x2={15.7} y2={17.7} {...strokeProps} />
            <Line x1={15.7} y1={6.3} x2={8.3} y2={10.7} {...strokeProps} />
          </>
        );

      case 'copy':
        return (
          <>
            <Rect x={9} y={9} width={11} height={11} rx={1.5} {...strokeProps} />
            <Path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" {...strokeProps} />
          </>
        );

      case 'star':
        return (
          <Path
            d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3z"
            {...strokeProps}
          />
        );

      case 'logout':
        return (
          <>
            <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...strokeProps} />
            <Polyline points="16 17 21 12 16 7" {...strokeProps} />
            <Line x1={21} y1={12} x2={9} y2={12} {...strokeProps} />
          </>
        );

      case 'edit':
        return (
          <>
            <Path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" {...strokeProps} />
          </>
        );

      case 'user':
        return (
          <>
            <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" {...strokeProps} />
            <Circle cx={12} cy={7.5} r={3.8} {...strokeProps} />
          </>
        );

      case 'mail':
        return (
          <>
            <Rect x={3} y={5} width={18} height={14} rx={2} {...strokeProps} />
            <Polyline points="3 7 12 13 21 7" {...strokeProps} />
          </>
        );

      case 'lock':
        return (
          <>
            <Rect x={4} y={11} width={16} height={10} rx={2} {...strokeProps} />
            <Path d="M8 11V7a4 4 0 0 1 8 0v4" {...strokeProps} />
          </>
        );

      case 'eye':
        return (
          <>
            <Path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z" {...strokeProps} />
            <Circle cx={12} cy={12} r={2.8} {...strokeProps} />
          </>
        );

      case 'eye-off':
        return (
          <>
            <Path d="M17.9 17.9A10.2 10.2 0 0 1 12 19.5C5.8 19.5 2 12 2 12a18.2 18.2 0 0 1 5.1-5.9" {...strokeProps} />
            <Path d="M10 5.2A9.5 9.5 0 0 1 12 5c6.2 0 10 7 10 7a17.6 17.6 0 0 1-2.1 3" {...strokeProps} />
            <Line x1={3} y1={3} x2={21} y2={21} {...strokeProps} />
          </>
        );

      case 'camera':
        return (
          <>
            <Path d="M21 19a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19V8.5A1.5 1.5 0 0 1 4.5 7H8l1.6-2.5h4.8L16 7h3.5A1.5 1.5 0 0 1 21 8.5V19z" {...strokeProps} />
            <Circle cx={12} cy={13.2} r={3.3} {...strokeProps} />
          </>
        );

      case 'image':
        return (
          <>
            <Rect x={3} y={4} width={18} height={16} rx={2} {...strokeProps} />
            <Circle cx={8.5} cy={9} r={1.4} {...strokeProps} />
            <Polyline points="21 15 16 10 6 20" {...strokeProps} />
          </>
        );

      case 'heart':
      case 'balloon':
        return (
          <Path
            d="M20.4 5.6a5.1 5.1 0 0 0-7.2 0L12 6.8l-1.2-1.2a5.1 5.1 0 1 0-7.2 7.2L12 21l8.4-8.2a5.1 5.1 0 0 0 0-7.2z"
            {...strokeProps}
          />
        );

      case 'gift':
        return (
          <>
            <Rect x={3.5} y={11} width={17} height={10} rx={1.5} {...strokeProps} />
            <Rect x={2.5} y={7.5} width={19} height={3.5} rx={1} {...strokeProps} />
            <Line x1={12} y1={7.5} x2={12} y2={21} {...strokeProps} />
            <Path d="M12 7.5H8.5a2 2 0 1 1 0-4C10.8 3.5 12 7.5 12 7.5z" {...strokeProps} />
            <Path d="M12 7.5h3.5a2 2 0 1 0 0-4C13.2 3.5 12 7.5 12 7.5z" {...strokeProps} />
          </>
        );

      case 'cake':
        return (
          <>
            <Rect x={3.5} y={11} width={17} height={9.5} rx={1.5} {...strokeProps} />
            <Path d="M3.5 15c2.2 1.2 4.3 1.2 6.5 0 1.4-.8 2.6-.8 4 0 2.2 1.2 4.3 1.2 6.5 0" {...strokeProps} />
            <Line x1={8.5} y1={11} x2={8.5} y2={7.5} {...strokeProps} />
            <Line x1={12} y1={11} x2={12} y2={6.8} {...strokeProps} />
            <Line x1={15.5} y1={11} x2={15.5} y2={7.5} {...strokeProps} />
            <Line x1={8.5} y1={4.6} x2={8.5} y2={5.2} {...strokeProps} />
            <Line x1={12} y1={3.8} x2={12} y2={4.4} {...strokeProps} />
            <Line x1={15.5} y1={4.6} x2={15.5} y2={5.2} {...strokeProps} />
          </>
        );

      case 'link':
        return (
          <>
            <Path d="M10 13.5a4.5 4.5 0 0 0 6.4.4l2.7-2.7a4.5 4.5 0 0 0-6.4-6.4L11.2 6.3" {...strokeProps} />
            <Path d="M14 10.5a4.5 4.5 0 0 0-6.4-.4L4.9 12.8a4.5 4.5 0 0 0 6.4 6.4l1.5-1.5" {...strokeProps} />
          </>
        );

      case 'check':
        return <Polyline points="20 6 9 17 4 12" {...strokeProps} />;

      case 'x':
        return (
          <>
            <Line x1={18} y1={6} x2={6} y2={18} {...strokeProps} />
            <Line x1={6} y1={6} x2={18} y2={18} {...strokeProps} />
          </>
        );

      case 'bell':
        return (
          <>
            <Path d="M18 8a6 6 0 0 0-12 0c0 7-3 8.5-3 8.5h18s-3-1.5-3-8.5" {...strokeProps} />
            <Path d="M13.7 20a2 2 0 0 1-3.4 0" {...strokeProps} />
          </>
        );

      case 'hat':
        return (
          <>
            <Circle cx={12} cy={8.5} r={5.5} {...strokeProps} />
            <Polyline points="8.5 13.5 7 21 12 18.5 17 21 15.5 13.5" {...strokeProps} />
          </>
        );

      case 'message':
        return (
          <Path
            d="M20.5 11.5a8 8 0 0 1-8.5 8 8.3 8.3 0 0 1-3.6-.8L3.5 20l1.3-4.6A8 8 0 1 1 20.5 11.5z"
            {...strokeProps}
          />
        );

      case 'clock':
        return (
          <>
            <Circle cx={12} cy={12} r={9} {...strokeProps} />
            <Polyline points="12 7 12 12 15.5 14" {...strokeProps} />
          </>
        );

      case 'send':
        return (
          <>
            <Line x1={21} y1={3} x2={10.5} y2={13.5} {...strokeProps} />
            <Path d="M21 3l-6.8 18-3.7-7.5L3 9.8 21 3z" {...strokeProps} />
          </>
        );

      case 'smile':
        return (
          <>
            <Circle cx={12} cy={12} r={9} {...strokeProps} />
            <Path d="M8.5 14.5c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2" {...strokeProps} />
            <Circle cx={9} cy={9.8} r={0.9} fill={color} stroke="none" />
            <Circle cx={15} cy={9.8} r={0.9} fill={color} stroke="none" />
          </>
        );

      case 'paperclip':
        return (
          <Path
            d="M21.2 11.4l-8.5 8.5a5.2 5.2 0 0 1-7.4-7.4l8.8-8.8a3.5 3.5 0 0 1 5 5l-8.8 8.8a1.75 1.75 0 0 1-2.5-2.5l8-8"
            {...strokeProps}
          />
        );

      case 'mic':
        return (
          <>
            <Rect x={9} y={3} width={6} height={11} rx={3} {...strokeProps} />
            <Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" {...strokeProps} />
            <Line x1={12} y1={18} x2={12} y2={21.5} {...strokeProps} />
            <Line x1={8.5} y1={21.5} x2={15.5} y2={21.5} {...strokeProps} />
          </>
        );

      case 'play':
        return <Path d="M7.5 5.5l11 6.5-11 6.5V5.5z" fill={color} stroke={color} strokeWidth={1.4} strokeLinejoin="round" />;

      case 'pause':
        return (
          <>
            <Rect x={6.5} y={5.5} width={3.5} height={13} rx={1} fill={color} stroke="none" />
            <Rect x={14} y={5.5} width={3.5} height={13} rx={1} fill={color} stroke="none" />
          </>
        );
    }
  };

  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {renderGlyph()}
      </Svg>
    </View>
  );
}
