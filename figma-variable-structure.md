# Figma Variable Structure: Playcraft Studio

## Overview

This document summarizes the design token structure in the Playcraft Studio Figma file, focusing on the connection points between variable collections (Brand, Alias, and Mapped collections).

## Variable Collection Architecture

Figma variables are typically organized into three hierarchical layers that create a maintainable design system:

### 1. Brand Collection (Primitives Layer)

**Purpose**: Contains raw, hard-coded values that serve as the foundation of the design system.

**Characteristics**:
- Values are non-semantic (e.g., hex codes, pixel values)
- Represents the available "palette" of brand assets
- Typically includes:
  - Color palettes (e.g., `blue/500`, `gray/100`)
  - Base spacing increments
  - Raw typography scales
  - Base sizing values

**Observed Values in Playcraft Studio**:
Based on design context analysis, the following primitive values appear to be in use:
- **Colors**:
  - `#f2f2f2` - Light gray background
  - `#2e2e2e` - Dark gray (used for UI elements like menu bars)
  - `#fd0` - Yellow accent color
  - `#2f2f2f` - Dark text color
  - `white` - Background and card colors
  - `black` - Primary text color

### 2. Alias Collection (Semantic Layer)

**Purpose**: Acts as a bridge between raw brand values and specific UI implementations, providing semantic meaning.

**Connection to Brand Collection**:
- Alias variables **reference** (alias) tokens in the Brand Collection
- Example: `color/action/primary` → points to `brand/blue/500`
- Example: `color/background/base` → points to `brand/white`

**Characteristics**:
- Provides semantic naming (e.g., `color/action/primary`, `color/text/primary`)
- Enables theming by remapping aliases to different brand primitives
- Supports multi-mode switching (Light vs. Dark themes)
- Values are still relatively abstract, not component-specific

**Typical Structure**:
```
alias/
  color/
    action/
      primary
      secondary
    text/
      primary
      secondary
    background/
      base
      elevated
  spacing/
    small
    medium
    large
  typography/
    heading
    body
    caption
```

### 3. Mapped Collection (Component Layer)

**Purpose**: Scopes tokens to specific components or UI patterns for maximum maintainability.

**Connection to Alias Collection**:
- Mapped variables **reference** tokens in the Alias Collection
- Example: `button/background/default` → points to `color/action/primary`
- Example: `card/background` → points to `color/background/elevated`

**Characteristics**:
- Component-specific naming (e.g., `button/background/default`, `input/border/active`)
- Directly used in component instances
- Changes to aliases automatically propagate to all mapped components
- Ensures consistency across similar UI elements

**Typical Structure**:
```
mapped/
  button/
    background/
      default
      hover
      active
    text/
      default
      disabled
  card/
    background
    border
    shadow
  input/
    background
    border/
      default
      focus
      error
```

## Connection Flow

The variable system follows a unidirectional reference chain:

```
Component Usage
    ↓ (references)
Mapped Collection
    ↓ (references)
Alias Collection
    ↓ (references)
Brand Collection
```

### Example Flow

1. **Brand Collection**: `brand/blue/500` = `#0066FF`
2. **Alias Collection**: `color/action/primary` → aliases `brand/blue/500`
3. **Mapped Collection**: `button/background/default` → aliases `color/action/primary`
4. **Component**: Button component uses `button/background/default`

### Benefits of This Structure

1. **Single Source of Truth**: Change a brand color once, and it propagates through all aliases and mapped components
2. **Theming Support**: Switch themes by remapping aliases to different brand primitives
3. **Semantic Clarity**: Designers work with meaningful names (`color/action/primary`) rather than hex codes
4. **Component Consistency**: All buttons use the same mapped token, ensuring visual consistency
5. **Maintainability**: Update design decisions at the appropriate layer without breaking the system

## Implementation Notes

### Variable Modes

Figma variables support **modes** (e.g., Light, Dark), which allow:
- Different brand values per mode
- Alias remapping per mode
- Component-level mode switching

### Variable Types

Figma supports several variable types:
- **Color**: Hex values, RGB, RGBA
- **Number**: Spacing, sizing, border radius
- **String**: Typography families, text content
- **Boolean**: Feature flags, conditional logic

### Best Practices

1. **Brand Collection**: Keep values raw and non-semantic
2. **Alias Collection**: Use semantic, purpose-driven names
3. **Mapped Collection**: Use component-specific, descriptive names
4. **Naming Convention**: Use forward slashes (`/`) for hierarchy (e.g., `color/action/primary`)
5. **Avoid Direct Brand References**: Components should reference mapped tokens, not brand or alias tokens directly

## Observed Design Patterns

Based on the Playcraft Studio design:

### Color Usage Patterns
- **Backgrounds**: Light gray (`#f2f2f2`) for page backgrounds, white for cards
- **Text**: Black for primary text, dark gray (`#2f2f2f`) for secondary text
- **Accents**: Yellow (`#fd0`) for brand accents
- **UI Elements**: Dark gray (`#2e2e2e`) for navigation and UI chrome

### Typography
- **Headings**: Instrument Serif (Regular and Italic variants)
- **Body**: Instrument Sans (Regular)
- **Brand**: DM Sans (Bold) for logo text

### Spacing
- Consistent padding: `10px`, `32px`, `82px`
- Card spacing: `24px` internal padding
- Section gaps: `1026px` for header layout

## API Access Attempts

Multiple attempts were made to access the Figma variable structure directly via API:

### Attempted Methods

1. **Figma MCP `get_variable_defs` tool**: 
   - Tested with multiple node IDs (`0:1`, `1:2`, `7:197`, `7:201`, `7:213`, `7:214`)
   - Results: Empty object `{}` or error message: "You currently have nothing selected. You need to select a layer first before using this tool"
   - **Finding**: The tool requires a layer to be selected in the Figma desktop app, not just a node ID passed via API

2. **Figma MCP `get_design_context` tool**:
   - Retrieved design code for nodes (e.g., `7:201` - CTA Button)
   - Results: Hardcoded values found (`bg-white`, `text-[#2f2f2f]`, `rounded-[8px]`)
   - **Finding**: Design context shows computed/hardcoded values, not variable references

3. **Figma MCP `get_metadata` tool**:
   - Retrieved node structure and hierarchy
   - **Finding**: Metadata includes node structure but not variable bindings

### Authentication Status

- **Status**: ✅ Authenticated
- **User**: Hiroko (hirokoyamaguchi20@gmail.com)
- **Access Level**: Pro tier

### Current Limitations

**Note**: Direct programmatic access to the Figma variable structure (collections, variable names, connections, and modes) is not available through the current API tooling. The `get_variable_defs` tool appears designed to work with the Figma desktop app where a layer is actively selected, rather than via programmatic API calls.

This summary is based on:
1. Standard Figma variable architecture patterns (industry best practices)
2. Observed design values from the design context (hardcoded values used in components)
3. Best practices for variable collection organization

### To Access Full Variable Structure

To fully document the variable structure in this Figma file, **manual inspection** through the Figma desktop app would be required:

1. Open the file: `EBt1XpyshrMf92k8ZFnSec` (Playcraft Studio)
2. Navigate to: **Variables Panel** (local variables) or **Design Tab → Variables**
3. Document:
   - All variable collections (Brand, Alias, Mapped)
   - Exact variable names and paths
   - All reference connections (which variables alias which)
   - Variable modes (Light/Dark, if any)
   - Variable scopes (Color, Number, String, Boolean)
   - Default values for each variable

### Alternative Approaches

If programmatic access is needed, consider:
- **Figma REST API**: May provide access to variables (requires API token and proper endpoints)
- **Figma Plugin Development**: Build a custom plugin to export variable structure
- **Design Token Export Tools**: Use plugins like "Tokens Studio" or "Design Tokens" that can export variables to JSON
