# Design Guidelines: Multilingual DSL Rules Editor

## Design Approach
**Selected System**: Material Design 3
**Justification**: Enterprise-grade productivity tool requiring robust form controls, excellent RTL support for Arabic, and clear visual hierarchy for data-heavy interfaces. Material Design's emphasis on structured layouts and accessibility aligns perfectly with validation-heavy rule editing workflows.

## Core Design Principles
1. **Functional Clarity**: Every UI element must clearly communicate its purpose - no decorative elements
2. **Bidirectional Fluidity**: Seamless language switching with proper RTL/LTR layout mirroring
3. **Validation Visibility**: Error states and feedback must be immediately apparent
4. **Grid-First Design**: The rules grid is the primary workspace - optimize for scanning and editing

## Typography Hierarchy

**Font Family**: Roboto (excellent Arabic support via Google Fonts)
- **Primary**: Roboto Regular 400
- **Emphasis**: Roboto Medium 500
- **Headers**: Roboto Bold 700

**Type Scale**:
- Page Title: text-2xl (24px) font-bold
- Section Headers: text-lg (18px) font-medium
- Body/Grid Content: text-base (16px) font-normal
- Helper Text/Labels: text-sm (14px) font-normal
- Error Messages: text-sm (14px) font-medium

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8 exclusively
- Component padding: p-4, p-6
- Section margins: my-6, my-8
- Grid gaps: gap-4
- Button spacing: px-6 py-2

**Container Structure**:
- Main workspace: max-w-7xl mx-auto with px-6
- Two-column layout: 70% rules grid / 30% configuration panel
- Mobile: Stack to single column with full-width grid

## Component Library

### Navigation Header
- Fixed top bar with height h-16
- Language switcher (flag icons + dropdown) - right aligned for LTR, left for RTL
- Save button (primary action) - always visible
- File upload/download controls

### Rules Grid Editor
- Table-based layout with clear column headers: Keyword | Object | Attribute | Operator | Value | Actions
- Each row contains:
  - Dropdown selects for Keywords, Objects, Attributes, Operators (Material Design filled variant)
  - Text input for Values (outlined variant)
  - Icon buttons for delete (trash icon) - size-6
- Add Rule button below grid (outlined button style)
- Row numbers/indices displayed in leftmost column
- Minimum 5 visible rows, scrollable if more

### Validation Feedback Panel
- Fixed bottom notification bar (h-12) for global validation status
- Inline error indicators on invalid rows:
  - Red border on problematic dropdown/input
  - Error icon (exclamation) next to field
  - Tooltip with specific error message on hover
- Success state: Green checkmark icon + "All rules valid" message
- Error state: Red X icon + "X errors found" with expandable details

### Configuration Panel (Collapsible Sidebar)
- Accordion-style sections for Objects, Attributes, Operators
- Add/Edit/Delete capabilities for each configuration type
- Save Configuration button at bottom
- Width: w-80 on desktop, full-width drawer on mobile

### File Management Controls
- Upload button with file input (accepts .dsl, .txt)
- Download button (generates file from current rules)
- Import preview modal showing parsed rules before applying

## Multilingual RTL Support

**Language Toggle**:
- Prominent toggle in header (EN ⟷ AR)
- Instant UI flip without page reload
- Preserve all rule content during switch

**RTL Layout Adaptations**:
- Mirror entire grid: columns reverse order in Arabic
- Text alignment: right-aligned for Arabic, left for English
- Icon positions flip appropriately
- Maintain logical tab order in both directions

## Interaction Patterns

**Grid Editing Flow**:
1. Click Add Rule → New row appears with default "If" keyword
2. Select dropdowns sequentially (left to right / right to left)
3. Tab navigation between fields
4. Real-time validation as dropdowns change
5. Delete icon removes row with confirmation modal

**Validation Triggers**:
- On field blur (individual field validation)
- On Save button click (full validation)
- On file import (entire file validation)

**Save Behavior**:
- Disabled Save button if validation fails
- Show loading spinner during save
- Success: Brief success message (2s), clear unsaved indicator
- Failure: Persistent error panel with specific issues

## Visual Feedback States

- **Unsaved Changes**: Amber dot indicator next to Save button
- **Saving**: Button shows spinner, disabled state
- **Saved Successfully**: Green checkmark flash (2s)
- **Validation Errors**: Red border + error icon on affected fields
- **Empty State**: Centered message "No rules yet. Click Add Rule to begin"

## Accessibility Standards
- ARIA labels on all dropdowns and inputs (in current language)
- Keyboard navigation: Tab through grid, Enter to open dropdowns, Escape to close
- Focus indicators: 2px solid outline on focused elements
- Error announcements via screen reader
- Minimum touch target: 44x44px for mobile buttons

## Responsive Breakpoints
- Desktop (lg+): Full two-column layout with configuration panel
- Tablet (md): Single column, collapsible side panel
- Mobile (base): Stacked layout, horizontal scroll for grid if needed, bottom sheet for configuration

**Critical Note**: No hero image needed - this is a productivity application. The rules grid is the hero element and should occupy 80% of viewport height immediately upon load.