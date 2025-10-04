# Mobile Design Guidelines

## Core Principles

1. Touch-First Design
- Minimum touch target size: 44x44px
- Adequate spacing between interactive elements: 8px minimum
- Touch feedback: Visual and haptic responses

2. Single-Hand Usage
- Key actions within thumb reach
- Bottom navigation for primary actions
- Pull-to-refresh for content updates

## Navigation Pattern

### Bottom Navigation Bar
```
┌──────────────────────────────────────────┐
│ [App Content Area]                       │
│                                          │
│                                          │
│                                          │
│                                          │
├──────────────────────────────────────────┤
│ 🏠     👥     ⚽     📊     👤          │
│ Home  Team  Train  Stats  Profile        │
└──────────────────────────────────────────┘
```

### Gestures
- Swipe left/right: Navigate between related screens
- Swipe down: Refresh content
- Long press: Context menu
- Pinch: Zoom tactical board

## Layout Guidelines

### Content Hierarchy
```
┌──────────────────────────────────────────┐
│ Header Area                              │
├──────────────────────────────────────────┤
│ Primary Content                          │
│ - Large, clear typography                │
│ - Key information first                  │
│ - Progressive disclosure                 │
│                                          │
├──────────────────────────────────────────┤
│ Secondary Actions                        │
└──────────────────────────────────────────┘
```

### Card Design
```
┌──────────────────────────────────────────┐
│ 📊 Title                                │
│ ────────────────────────────────────     │
│ Content with clear hierarchy             │
│ - Primary info (16px)                    │
│ - Secondary info (14px)                  │
│                                          │
│ [Primary Action]  [Secondary Action]     │
└──────────────────────────────────────────┘
```

## Component Adaptations

### Buttons
- Height: 48px (touch-friendly)
- Width: Flexible or full-width
- Spacing: 16px between buttons

```
┌──────────────────────────────────────────┐
│ [Primary Action Button - Full Width]     │
├──────────────────────────────────────────┤
│ [Secondary Action] [Tertiary Action]     │
└──────────────────────────────────────────┘
```

### Forms
- Input height: 48px
- Label position: Above input
- Clear error states
- Native input types

```
┌──────────────────────────────────────────┐
│ Label                                    │
│ ┌────────────────────────────────────┐   │
│ │ Input text                         │   │
│ └────────────────────────────────────┘   │
│ Helper text or error message             │
└──────────────────────────────────────────┘
```

## Section-Specific Guidelines

### Coach View
```
┌──────────────────────────────────────────┐
│ Today's Practice                         │
├──────────────────────────────────────────┤
│ [Quick Actions]                          │
│ ⚽ Start    📋 Plan    👥 Roster         │
│                                          │
│ [Key Metrics]                            │
│ Attendance: 15/18                        │
│ Performance: 85%                         │
│                                          │
│ [Recent Activity]                        │
└──────────────────────────────────────────┘
```

### Player View
```
┌──────────────────────────────────────────┐
│ 🌟 Level 3: Rising Star                  │
├──────────────────────────────────────────┤
│ [Daily Challenge]                        │
│ Complete 50 passes                       │
│ Progress: [▰▰▰▱▱] 30/50                 │
│                                          │
│ [Skills Focus]                           │
│ Today: Ball Control                      │
│ [Start Training]                         │
└──────────────────────────────────────────┘
```

### Parent View
```
┌──────────────────────────────────────────┐
│ Sarah's Progress                         │
├──────────────────────────────────────────┤
│ [Next Practice]                          │
│ Wednesday, 4:00 PM                       │
│                                          │
│ [Recent Achievements]                    │
│ 🏆 Perfect Attendance                    │
│ 🌟 Most Improved                         │
│                                          │
│ [Communication]                          │
│ 2 new messages                           │
└──────────────────────────────────────────┘
```

## Animation Guidelines

### Transitions
- Page transitions: 300ms slide
- Modal presentations: 250ms fade up
- List item animations: 200ms fade in

### Loading States
```
┌──────────────────────────────────────────┐
│           ⚽                             │
│      Loading Content...                  │
│    [▰▰▰▱▱▱] 50%                        │
└──────────────────────────────────────────┘
```

### Micro-interactions
- Button press: Scale 0.98
- Success feedback: Check mark animation
- Error feedback: Shake animation

## Responsive Breakpoints

### Portrait Mode
- Small phones: 320px - 359px
- Medium phones: 360px - 399px
- Large phones: 400px+

### Landscape Mode
- Handle with care
- Optimal for tactical board
- Simplified navigation

## Platform-Specific Considerations

### iOS
- Native components
- System fonts
- Bottom safe area

### Android
- Material Design elements
- Back button support
- Dynamic theme colors

## Performance Guidelines

1. Image Optimization
- Lazy loading
- Responsive images
- WebP format

2. Animation Performance
- Hardware acceleration
- RAF for smooth animations
- Debounce touch events

3. Loading States
- Skeleton screens
- Progressive loading
- Cached content