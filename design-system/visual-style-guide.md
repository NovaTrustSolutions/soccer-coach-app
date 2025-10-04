# Visual Style Guide

## Photography Style

### Player Photos
```
Profile Photos
┌────────────────────┐
│     ⚽             │
│    👤             │
│                   │
└────────────────────┘
- Square format (1:1)
- Centered composition
- Clean background
- Natural lighting
- Minimum size: 400x400px

Action Shots
┌────────────────────┐
│   🏃‍♀️             │
│        ⚽          │
│                   │
└────────────────────┘
- 16:9 landscape format
- Dynamic composition
- Sharp focus on player
- High contrast
- Minimum size: 1280x720px
```

### Team Photos
```
Group Photos
┌────────────────────────────┐
│     👥👥👥👥              │
│     👥👥👥👥              │
└────────────────────────────┘
- 3:2 landscape format
- Two rows arrangement
- Uniform spacing
- Stadium/field background
- Minimum size: 1800x1200px

Celebration Shots
┌────────────────────────────┐
│        🎉                  │
│     👥👥👥                │
│                           │
└────────────────────────────┘
- Natural, candid moments
- High energy composition
- Vibrant colors
- Minimum size: 1600x900px
```

## Iconography

### Navigation Icons
```
Primary Navigation
┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐
│ 🏠 │ │ 👥 │ │ ⚽ │ │ 📊 │
└─────┘ └─────┘ └─────┘ └─────┘
Style:
- 24x24px base size
- 2px stroke weight
- Rounded corners
- Filled state for active

Action Icons
┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐
│ ✏️ │ │ 🗑️ │ │ 📤 │ │ ⚙️ │
└─────┘ └─────┘ └─────┘ └─────┘
Style:
- 20x20px base size
- Clear silhouettes
- Consistent weight
- Optional labels
```

### Status Icons
```
System Status
┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐
│ ✓ │ │ ⚠️ │ │ ❌ │ │ ℹ️ │
└─────┘ └─────┘ └─────┘ └─────┘
Style:
- 16x16px base size
- Bold shapes
- High contrast
- Clear meaning

Progress Icons
┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐
│ 🌟 │ │ 📈 │ │ 🏆 │ │ 🎯 │
└─────┘ └─────┘ └─────┘ └─────┘
Style:
- 32x32px base size
- Animated versions
- Celebratory feel
- Achievement-focused
```

## Illustration Style

### Onboarding Illustrations
```
Welcome Screen
┌────────────────────────────┐
│         ⚽                 │
│     🏃‍♀️    🏃‍♂️           │
│                           │
│     [Get Started]         │
└────────────────────────────┘
Style:
- Simple, clean lines
- Friendly characters
- Motion elements
- Brand colors

Feature Highlights
┌────────────────────────────┐
│     📊     📱     🎮      │
│   Stats   App    Games     │
└────────────────────────────┘
Style:
- Icon-based
- Clear metaphors
- Consistent style
- Interactive elements
```

### Empty States
```
No Data
┌────────────────────────────┐
│         📊                 │
│     No stats yet!          │
│     Start training         │
│     to see progress        │
└────────────────────────────┘
Style:
- Centered composition
- Encouraging message
- Clear call-to-action
- Light, positive tone

Loading State
┌────────────────────────────┐
│         ⚽                 │
│     Loading...            │
│                           │
└────────────────────────────┘
Style:
- Minimal animation
- Brand-appropriate
- Non-distracting
- Informative
```

## Content Presentation

### Data Visualization
```
Progress Charts
┌────────────────────────────┐
│ Skills Growth              │
│                           │
│      📈                   │
│                           │
│ Week 1    Week 2    Week 3│
└────────────────────────────┘
Style:
- Clean axes
- Clear labels
- Brand colors
- Smooth animations

Performance Metrics
┌────────────────────────────┐
│ Team Stats                 │
│ ▰▰▰▰▱▱ Attendance         │
│ ▰▰▰▱▱▱ Performance        │
│ ▰▰▰▰▰▱ Teamwork           │
└────────────────────────────┘
Style:
- Visual hierarchy
- Color coding
- Simple indicators
- Comparative view
```

### Content Cards
```
Drill Card
┌────────────────────────────┐
│ ⚽ Passing Practice       │
│ ────────────────          │
│ Duration: 15 min          │
│ Difficulty: ★★★☆☆        │
│ [Start] [Share]           │
└────────────────────────────┘
Style:
- Clear hierarchy
- Action emphasis
- Consistent spacing
- Visual feedback

Achievement Card
┌────────────────────────────┐
│ 🏆 Master Passer          │
│ ────────────────          │
│ Complete 1000 passes      │
│ Progress: 750/1000        │
│ [View Details]            │
└────────────────────────────┘
Style:
- Achievement focus
- Progress indication
- Motivational design
- Clear goals
```

## Animation Guidelines

### Micro-animations
```
Button States
Normal    Hover     Active
┌────┐   ┌────┐   ┌────┐
│ OK │ → │ OK │ → │ OK │
└────┘   └────┘   └────┘
Style:
- 200ms duration
- Ease-in-out
- Scale: 1.02 hover
- Scale: 0.98 active

Progress Updates
Before         After
[▰▰▱▱▱] → [▰▰▰▱▱]
Style:
- Smooth transitions
- 300ms duration
- Color shifts
- Progress indicators
```

### Page Transitions
```
Screen Change
┌─────────┐     ┌─────────┐
│ Screen 1│  →  │Screen 2 │
└─────────┘     └─────────┘
Style:
- Slide transitions
- 300ms duration
- Maintain context
- Smooth easing

Modal Display
┌─────────────────┐
│    ╭─────╮     │
│    │Modal│     │
│    ╰─────╯     │
└─────────────────┘
Style:
- Fade + scale
- 250ms duration
- Backdrop blur
- Centered focus
```

## Responsive Design

### Layout Adaptation
```
Desktop (1024px+)
┌────────┬────────┬────────┐
│ Panel1 │ Panel2 │ Panel3 │
└────────┴────────┴────────┘

Tablet (768px-1023px)
┌────────┬────────┐
│ Panel1 │ Panel2 │
├────────┴────────┤
│     Panel3      │
└─────────────────┘

Mobile (320px-767px)
┌─────────────┐
│   Panel1    │
├─────────────┤
│   Panel2    │
├─────────────┤
│   Panel3    │
└─────────────┘
```

### Image Scaling
```
Responsive Images
Desktop: Original
Tablet:  75% scale
Mobile:  50% scale

Format Priority
1. WebP with fallback
2. PNG for icons
3. JPEG for photos
4. SVG for graphics
```