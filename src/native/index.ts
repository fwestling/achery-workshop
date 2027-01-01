export { NativeThemeProvider, useTheme } from './theme/ThemeContext'
export { resolveFont } from './theme/fonts'
export type { FontRole, FontWeightName, NativeFonts, FontStyle } from './theme/fonts'
export type {
  NativeThemeProviderProps,
  NativeThemeContextValue,
  ThemeStorage,
} from './theme/ThemeContext'

export {
  Text, Button, Card, Badge, Field, Input, Textarea, useFieldControl,
  Glyph, GlyphPicker,
  Skeleton, ProgressBar, Checkbox, Toggle, Tabs,
  ToastProvider, useToast, useToastInset,
  HelpButton, HELP_SHEET_CLOSE_MS, Tour,
  StatusDot, SegmentedControl, ScreenNav,
  Disclosure, BottomSheet, SheetRow, BottomTabBar,
  Modal, ConfirmDialogProvider, useConfirm,
  AdaptivePanel, useIsPanelDocked, ADAPTIVE_PANEL_BREAKPOINT,
  Marginalia, TagInput,
  BarChart, Sparkline,
  Screen, ScreenProvider, Section, ListRow, ListGroupHeader, ListCard,
  EmptyState, ErrorState, ScreenSkeleton,
} from './components/index'
export type {
  TextProps,
  BarChartProps, BarChartDatum,
  SparklineProps, SparklineTone,
  ButtonProps, ButtonVariant, ButtonSize,
  CardProps, CardVariant, CardPadding,
  BadgeProps, BadgeTone, BadgeVariant,
  FieldControl, FieldProps, InputProps, TextareaProps,
  NativeGlyphProps,
  GlyphPickerProps,
  SkeletonProps,
  ProgressBarProps,
  CheckboxProps,
  ToggleProps,
  TabsProps, TabItem,
  ToastProviderProps, ToastData, ToastOptions,
  StatusDotProps,
  SegmentedControlProps, NativeSegmentOption,
  ScreenNavProps,
  DisclosureProps,
  BottomSheetProps, SheetRowProps,
  ModalProps, ConfirmOptions, ConfirmFn,
  AdaptivePanelProps,
  BottomTabBarProps, BottomTabItem,
  MarginaliaProps, TagInputProps,
  HelpButtonProps, TourProps, TourCard,
  ScreenProps, TabScreenProps, PushedScreenProps, ScreenPinnedAction,
  ScreenProviderProps, ScreenSettings, ScreenHelp,
  SectionProps, ListRowProps, ListGroupHeaderProps, ListCardProps, ActionSheetItem,
  EmptyStateProps, ErrorStateProps, ScreenSkeletonProps,
} from './components/index'
export { useScreenLoading } from './hooks/useScreenLoading'
export type { ScreenLoading } from './hooks/useScreenLoading'

// Glyph utilities — pure TS, work on native
export type { GlyphName } from '../types/components'
export {
  searchGlyphs, glyphLabel, glyphCategory,
  GlyphCategories, GlyphAliases, RenamedGlyphs, currentGlyphName,
} from '../glyphs/glyphMeta'
