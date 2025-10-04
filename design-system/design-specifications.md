# Design Specifications

## Brand Identity

### Logo
- Primary logo: Modern soccer ball icon integrated with app name
- Monogram: Simplified ball icon for small spaces
- Colors: Green (#2E7D32) and White (#FFFFFF)

### Brand Voice
- Professional yet friendly
- Encouraging and positive
- Clear and concise
- Age-appropriate language for different user types

## UI Design System

### Layout Grid
- Base unit: 8px
- Column grid: 12 columns
- Gutters: 24px
- Margins: 32px on desktop, 16px on mobile

### Component Design

#### Cards
```
┌────────────────────┐
│ [Icon]   Title    │
├────────────────────┤
│                    │
│     Content        │
│                    │
├────────────────────┤
│ [Actions]         │
└────────────────────┘
```

#### Navigation
```
┌────────────────────────────────────────┐
│ Logo   [Main Nav]        [User Menu]   │
└────────────────────────────────────────┘
```

#### Buttons
- Primary: Solid green (#2E7D32)
- Secondary: White with green border
- Accent: Energy red (#FF6B6B)
- Disabled: Gray (#E0E0E0)

## Section-Specific Designs

### 1. Coach Dashboard
```
┌─────────────────────────────────────────────┐
│ Team Overview                               │
├─────────────┬─────────────┬────────────────┤
│ Attendance  │ Performance │ Next Practice  │
│ [Chart]     │ [Stats]     │ [Schedule]     │
└─────────────┴─────────────┴────────────────┘

┌─────────────────────┐ ┌─────────────────────┐
│ Quick Actions       │ │ Recent Activity     │
│ [Action Buttons]    │ │ [Activity Feed]     │
└─────────────────────┘ └─────────────────────┘
```

### 2. Kids Interface
```
┌─────────────────────────────────────────────┐
│ Player Progress Bar                         │
├─────────────────────────────────────────────┤
│ [Avatar]                                    │
│ Current Level: [Progress Indicator]         │
└─────────────────────────────────────────────┘

┌─────────────┐ ┌─────────────┐ ┌────────────┐
│ Daily       │ │ Skills      │ │ Fun        │
│ Challenge   │ │ Training    │ │ Zone       │
└─────────────┘ └─────────────┘ └────────────┘
```

### 3. Parent Portal
```
┌─────────────────────────────────────────────┐
│ Child's Progress Overview                   │
├─────────────────────────────────────────────┤
│ [Performance Metrics]    [Recent Activity]  │
└─────────────────────────────────────────────┘

┌─────────────────────┐ ┌─────────────────────┐
│ Team Calendar       │ │ Communications      │
│ [Schedule View]     │ │ [Message Center]    │
└─────────────────────┘ └─────────────────────┘
```

## Interactive Elements

### Animations
1. Progress Animations
   - Smooth progress bar fills
   - Achievement unlocks with confetti effect
   - Level-up celebrations

2. Transitions
   - Page transitions: Slide effect
   - Modal transitions: Fade with scale
   - Menu transitions: Smooth height/width changes

### Micro-interactions
1. Buttons
   - Hover: Scale 1.02x
   - Active: Scale 0.98x
   - Loading: Spinning animation

2. Cards
   - Hover: Subtle elevation increase
   - Select: Highlight border
   - Delete: Fade out

## Responsive Design

### Breakpoints
- Mobile: 320px - 767px
- Tablet: 768px - 1023px
- Desktop: 1024px+

### Layout Adjustments
```
Desktop
┌────────┬────────┬────────┐
│ Panel1 │ Panel2 │ Panel3 │
└────────┴────────┴────────┘

Tablet
┌────────┬────────┐
│ Panel1 │ Panel2 │
├────────┴────────┤
│     Panel3      │
└─────────────────┘

Mobile
┌─────────────┐
│   Panel1    │
├─────────────┤
│   Panel2    │
├─────────────┤
│   Panel3    │
└─────────────┘
```

## Icon System

### Custom Icons
1. Soccer-specific
   - Ball
   - Goal
   - Field
   - Whistle
   - Trophy

2. Navigation
   - Dashboard
   - Calendar
   - Messages
   - Profile
   - Settings

### Icon Guidelines
- Line weight: 2px
- Corner radius: 2px
- Size: 24x24px (default)
- Format: SVG

## Motion Design

### Transitions
1. Page Transitions
   ```
   Duration: 300ms
   Easing: cubic-bezier(0.4, 0, 0.2, 1)
   ```

2. Element Transitions
   ```
   Duration: 200ms
   Easing: ease-out
   ```

### Loading States
1. Primary Loader
   ```
   Animation: Rotating soccer ball
   Duration: 1.5s
   Loop: Infinite
   ```

2. Progress Indicators
   ```
   Animation: Gradient flow
   Duration: 2s
   Loop: Infinite
   ```

## Accessibility

### Color Contrast
- All text meets WCAG 2.1 AA standards
- Interactive elements have clear focus states
- Alternative color schemes for color-blind users

### Typography
- Minimum text size: 16px
- Line height: 1.5
- Letter spacing: 0.5px for better readability

## Implementation Guidelines

### CSS Architecture
```scss
// Component Structure
.component {
  &__element {
    // Base styles
    
    &--modifier {
      // Modifier styles
    }
    
    @media (min-width: $breakpoint-tablet) {
      // Responsive styles
    }
  }
}
```

### Component States
```scss
// Interactive States
.component {
  transition: transform 0.2s ease;
  
  &:hover {
    transform: scale(1.02);
  }
  
  &:active {
    transform: scale(0.98);
  }
  
  &.is-selected {
    border-color: $color-primary;
  }
}
```