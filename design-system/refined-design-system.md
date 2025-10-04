# Refined Design System

## Brand Foundation

### Primary Colors
```
Primary Green (Base)
┌───────────────┐
│   #2E7D32    │ Main Actions, Headers
└───────────────┘

Green Variations
┌───────────────┬───────────────┬───────────────┐
│   #1B5E20    │   #4CAF50    │   #81C784    │
│     Dark     │    Light     │   Lighter    │
└───────────────┴───────────────┴───────────────┘
```

### Secondary Colors
```
Accent Colors
┌───────────────┬───────────────┬───────────────┐
│   #FF6B6B    │   #FFA726    │   #42A5F5    │
│     Red      │    Orange    │     Blue     │
└───────────────┴───────────────┴───────────────┘

Neutral Palette
┌───────────────┬───────────────┬───────────────┐
│   #2C3E50    │   #95A5A6    │   #ECF0F1    │
│    Dark      │    Medium    │    Light     │
└───────────────┴───────────────┴───────────────┘
```

### Status Colors
```
System States
┌───────────────┬───────────────┬───────────────┐
│   #4CAF50    │   #FFC107    │   #F44336    │
│   Success    │   Warning    │    Error     │
└───────────────┴───────────────┴───────────────┘
```

## Typography System

### Font Hierarchy
```
Headings (Poppins)
┌────────────────────────────────────────┐
│ H1: 32px/40px - Bold                  │
│ H2: 24px/32px - SemiBold             │
│ H3: 20px/28px - SemiBold             │
│ H4: 18px/24px - SemiBold             │
└────────────────────────────────────────┘

Body Text (Inter)
┌────────────────────────────────────────┐
│ Large: 16px/24px                      │
│ Regular: 14px/20px                    │
│ Small: 12px/16px                      │
└────────────────────────────────────────┘
```

## Component Library

### Buttons
```
Primary Button
┌────────────────────┐
│    TAKE ACTION    │ Background: #2E7D32
└────────────────────┘ Text: White

Secondary Button
┌────────────────────┐
│     DETAILS       │ Border: #2E7D32
└────────────────────┘ Text: #2E7D32

Text Button
[ View More > ]       Text: #2E7D32
                     No background
```

### Input Fields
```
Default State
┌────────────────────────────────────────┐
│ Label                                  │
│ ┌────────────────────────────────────┐ │
│ │ Input text                         │ │
│ └────────────────────────────────────┘ │
└────────────────────────────────────────┘

Focus State
┌────────────────────────────────────────┐
│ Label                                  │
│ ┌────────────────────────────────────┐ │
│ │ Input text                         │ │
│ └────────────────────────────────────┘ │
│ Helper text                            │
└────────────────────────────────────────┘
```

### Cards
```
Standard Card
┌────────────────────────────────────────┐
│ 📊 Title                              │
├────────────────────────────────────────┤
│ Content                                │
│ • List item                           │
│ • List item                           │
├────────────────────────────────────────┤
│ [Primary Action] [Secondary Action]    │
└────────────────────────────────────────┘

Interactive Card
┌────────────────────────────────────────┐
│ ⚽ Training Session                    │
├────────────────────────────────────────┤
│ Time: 4:00 PM                         │
│ Location: Main Field                   │
│ Status: [▰▰▰▱▱] 60%                   │
├────────────────────────────────────────┤
│ [Start] [Share] [More...]             │
└────────────────────────────────────────┘
```

### Navigation
```
Top Navigation (Desktop)
┌──────────────────────────────────────────────────────────┐
│ Logo   Dashboard  Teams  Training  Stats     👤 Profile  │
└──────────────────────────────────────────────────────────┘

Bottom Navigation (Mobile)
┌──────────────────────────────────────────┐
│ 🏠     👥     ⚽     📊     👤          │
│ Home  Team  Train  Stats  More           │
└──────────────────────────────────────────┘
```

## Interactive Elements

### Progress Indicators
```
Linear Progress
[▰▰▰▰▰▱▱▱▱▱] 50%

Circular Progress
   ╭────╮
   │ 75%│
   ╰────╯

Loading States
⚽ Loading...
```

### Notifications
```
Success Toast
┌────────────────────────────────────────┐
│ ✓ Changes saved successfully          │
└────────────────────────────────────────┘

Alert Toast
┌────────────────────────────────────────┐
│ ⚠️ Please complete all required fields │
└────────────────────────────────────────┘
```

## Layout System

### Grid System
```
Desktop Grid (12 columns)
┌─┬─┬─┬─┬─┬─┬─┬─┬─┬─┬─┬─┐
│ │ │ │ │ │ │ │ │ │ │ │ │
└─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┘

Tablet Grid (8 columns)
┌─┬─┬─┬─┬─┬─┬─┬─┐
│ │ │ │ │ │ │ │ │
└─┴─┴─┴─┴─┴─┴─┴─┘

Mobile Grid (4 columns)
┌─┬─┬─┬─┐
│ │ │ │ │
└─┴─┴─┴─┘
```

### Spacing System
```
Spacing Scale
4px  - Minimal spacing
8px  - Default spacing
16px - Component spacing
24px - Section spacing
32px - Large spacing
48px - Extra large spacing
```

## Animation Guidelines

### Micro-interactions
```
Button Press
Scale: 0.98
Duration: 100ms
Easing: ease-out

Hover Effect
Scale: 1.02
Duration: 200ms
Easing: ease-in-out
```

### Page Transitions
```
Slide Transition
Duration: 300ms
Easing: cubic-bezier(0.4, 0, 0.2, 1)

Fade Transition
Duration: 200ms
Easing: ease-in-out
```

## Gamification Elements

### Achievement Badges
```
┌────────────┐ ┌────────────┐ ┌────────────┐
│    🥇     │ │    🌟     │ │    ⚽      │
│   Gold    │ │   Star    │ │   Skill    │
└────────────┘ └────────────┘ └────────────┘
```

### Level Indicators
```
Level Display
┌────────────────────────────────┐
│ Level 3: Rising Star ⭐        │
│ [▰▰▰▰▱▱▱▱▱▱] 450/1000 XP     │
└────────────────────────────────┘
```

## Accessibility Guidelines

### Color Contrast
```
Text Contrast Ratios
Regular text: 4.5:1 minimum
Large text: 3:1 minimum
```

### Touch Targets
```
Minimum Touch Size
┌──────────┐
│  44px    │ Minimum touch target size
│  44px    │ for interactive elements
└──────────┘
```

### Focus States
```
Focus Indicator
┌────────────────────┐
│     Button        │ 2px solid #2E7D32
└────────────────────┘ High contrast outline
```

## Responsive Behavior

### Breakpoints
```
Device Breakpoints
Mobile: 320px - 767px
Tablet: 768px - 1023px
Desktop: 1024px+
```

### Component Adaptation
```
Card Adaptation
Desktop
┌────────┬────────┬────────┐
│ Card 1 │ Card 2 │ Card 3 │
└────────┴────────┴────────┘

Tablet
┌────────┬────────┐
│ Card 1 │ Card 2 │
├────────┴────────┤
│     Card 3      │
└─────────────────┘

Mobile
┌─────────────┐
│   Card 1    │
├─────────────┤
│   Card 2    │
├─────────────┤
│   Card 3    │
└─────────────┘
```

## Performance Guidelines

### Image Optimization
```
Image Formats
Avatar: 150x150px WebP
Icons: SVG
Backgrounds: Optimized JPG
```

### Loading States
```
Skeleton Loading
┌────────────────────┐
│ ▒▒▒▒▒▒▒▒▒▒▒▒     │
│ ▒▒▒▒▒▒            │
│ ▒▒▒▒▒▒▒▒▒▒▒▒     │
└────────────────────┘
```