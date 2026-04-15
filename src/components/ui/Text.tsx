import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { textPresets, TextPreset } from '../../theme/typography';

interface TextProps extends RNTextProps {
  preset?: TextPreset;
  color?: string;
}

export function Text({
  preset = 'body',
  color,
  style,
  children,
  ...rest
}: TextProps) {
  const presetStyle = textPresets[preset];

  return (
    <RNText
      style={[
        {
          fontFamily: presetStyle.fontFamily,
          fontSize: presetStyle.fontSize,
          lineHeight: presetStyle.fontSize * presetStyle.lineHeight,
          color: color ?? colors.textPrimary,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}
