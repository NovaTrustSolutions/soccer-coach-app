# Interaction Patterns

## Navigation Patterns

### Main Navigation
```
Desktop Header
┌─────────────────────────────────────────────────────────┐
│ Logo    [Tab]  [Tab]  [Tab]  [Tab]     [Profile Menu]  │
└─────────────────────────────────────────────────────────┘
Behavior:
- Active tab: Solid underline
- Hover: Semi-transparent underline
- Click: Smooth transition to new section

Mobile Bottom Nav
┌─────────────────────────────┐
│ [Tab] [Tab] [Tab] [Tab]    │
└─────────────────────────────┘
Behavior:
- Active: Icon filled + label
- Inactive: Icon outline only
- Press: Haptic feedback
```

### Drill Navigation
```
Desktop List View
┌─────────────────────────────┐
│ ⚽ Drill Title              │
│ Description preview...      │
│ [Difficulty] [Duration]     │
└─────────────────────────────┘
Behavior:
- Hover: Subtle elevation
- Click: Expand details
- Right-click: Quick actions

Mobile List View
┌─────────────────────────────┐
│ ⚽ Drill Title           >  │
│ Key metrics                 │
└─────────────────────────────┘
Behavior:
- Tap: Open details
- Long press: Quick actions
- Swipe left: Quick actions
```

## Card Interactions

### Practice Session Card
```
Default State
┌─────────────────────────────┐
│ 🏃 Today's Practice        │
│ 4:00 PM - Main Field       │
│ [Start] [Details]          │
└─────────────────────────────┘

Expanded State
┌─────────────────────────────┐
│ 🏃 Today's Practice        │
│ 4:00 PM - Main Field       │
│                            │
│ • Warm-up (15min)          │
│ • Passing Drills (20min)   │
│ • Scrimmage (25min)        │
│                            │
│ [Start] [Edit] [Share]     │
└─────────────────────────────┘

Behavior:
- Click/Tap "Details": Expand
- Hover: Subtle elevation
- Active: Pressed state
```

### Achievement Card
```
Locked State
┌─────────────────────────────┐
│ 🔒 Mystery Achievement     │
│ Complete challenges to      │
│ unlock this achievement     │
└─────────────────────────────┘

Unlocking Animation
┌─────────────────────────────┐
│ 🎉 Achievement Unlocked!   │
│ "Perfect Practice"          │
│ [Claim Reward]             │
└─────────────────────────────┘

Behavior:
- Unlock: Celebration animation
- Claim: Confetti effect
- Share: Social share sheet
```

## Form Patterns

### Input Field States
```
Default
┌─────────────────────────────┐
│ Label                       │
│ │                          │
└─────────────────────────────┘

Focus
┌─────────────────────────────┐
│ Label                       │
│ │                          │
│ Helper text                 │
└─────────────────────────────┘

Error
┌─────────────────────────────┐
│ Label                       │
│ │ Invalid input            │
│ ⚠️ Error message           │
└─────────────────────────────┘

Success
┌─────────────────────────────┐
│ Label                       │
│ │ Valid input              │
│ ✓ Looks good!              │
└─────────────────────────────┘

Behavior:
- Focus: Smooth label animation
- Error: Red highlight + shake
- Success: Green check fade in
```

### Search Patterns
```
Collapsed State
┌─────────────────────────────┐
│ 🔍                         │
└─────────────────────────────┘

Expanded State
┌─────────────────────────────┐
│ 🔍 │Search drills...       │
│ [Recent searches]           │
└─────────────────────────────┘

Results State
┌─────────────────────────────┐
│ 🔍 │Passing drill          │
│ • Basic Passing (3min)      │
│ • Advanced Passing (5min)   │
│ • Team Passing Game (10min) │
└─────────────────────────────┘

Behavior:
- Click: Expand smoothly
- Type: Live search results
- Select: Fill and collapse
```

## Progress Indicators

### Loading States
```
Initial Load
┌─────────────────────────────┐
│        ⚽                   │
│    Loading content...       │
└─────────────────────────────┘

Content Skeleton
┌─────────────────────────────┐
│ ▒▒▒▒▒▒▒▒▒▒ ░░░            │
│ ▒▒▒▒ ░░░░░░░              │
│ ▒▒▒▒▒▒▒▒ ░░░              │
└─────────────────────────────┘

Refresh Indicator
┌─────────────────────────────┐
│ ↻ Updating...              │
│ Last updated: 2 min ago     │
└─────────────────────────────┘

Behavior:
- Initial: Bouncing ball
- Refresh: Rotating arrow
- Success: Fade transition
```

### Progress Tracking
```
Skills Progress
┌─────────────────────────────┐
│ Passing Skills              │
│ [▰▰▰▰▱▱] 67%              │
│ +3 points today            │
└─────────────────────────────┘

Level Progress
┌─────────────────────────────┐
│ Level 3: Rising Star        │
│ [▰▰▰▰▰▱▱▱▱▱]              │
│ 450/1000 XP to Level 4     │
└─────────────────────────────┘

Behavior:
- Progress: Smooth fill
- Milestone: Pulse animation
- Level up: Celebration
```

## Tactical Board

### Field Interaction
```
Default View
┌─────────────────────────────┐
│    ▲      ▲      ▲         │
│                            │
│    ▲      ▲      ▲         │
│                            │
│          ▲                 │
└─────────────────────────────┘

Drawing Mode
┌─────────────────────────────┐
│    ▲      ▲      ▲         │
│     ↗      ↗               │
│    ▲  →   ▲      ▲         │
│                            │
│          ▲                 │
└─────────────────────────────┘

Behavior:
- Drag: Move players
- Pinch: Zoom field
- Draw: Create movement lines
```

## Notification System

### Toast Notifications
```
Success Toast
┌─────────────────────────────┐
│ ✓ Changes saved            │
└─────────────────────────────┘

Warning Toast
┌─────────────────────────────┐
│ ⚠️ Connection lost         │
│ [Retry]                     │
└─────────────────────────────┘

Achievement Toast
┌─────────────────────────────┐
│ 🏆 New Achievement!        │
│ "Perfect Practice"          │
│ [View] [Share]             │
└─────────────────────────────┘

Behavior:
- Enter: Slide up + fade
- Exit: Fade out
- Action: Hover highlight
```

## Gesture Patterns

### Mobile Gestures
```
List Items
┌─────────────────────────────┐
│ Item Title            ⋮    │
└─────────────────────────────┘
- Swipe left: Quick actions
- Swipe right: Complete/Archive
- Long press: Selection mode

Content Areas
┌─────────────────────────────┐
│ Main Content Area           │
└─────────────────────────────┘
- Pull down: Refresh
- Pinch: Zoom (where applicable)
- Double tap: Quick expand
```

### Desktop Gestures
```
Mouse Interactions
- Hover: Show additional info
- Right-click: Context menu
- Scroll: Smooth pagination
- Drag: Reorder items

Keyboard Navigation
- Tab: Focus navigation
- Enter: Activate
- Esc: Close/Cancel
- Space: Toggle selection
```