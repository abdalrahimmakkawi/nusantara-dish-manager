# Teacher Guide: How to Change Prices and Names

## Overview
This guide explains how dish prices and names are changed in the Nusantara Dish Manager application.

## Three Ways to Change Data

### 1. Using the Web UI (Easiest for Demo)
**Best for:** Live demonstration during presentation

**Steps:**
1. Open the website in a browser
2. Log in with Google or email/password
3. Navigate to "Inventory" or "Search & Sort" tab
4. Click the "Edit" button (pencil icon) on any dish
5. Change the price or name in the form
6. Click "Save"
7. The change is immediately reflected in the UI (real-time)

**What happens in the code:**
- `DishForm.tsx` opens the edit modal (line ~28)
- User modifies the form fields
- `handleSubmit()` calls `dishService.updateDish()` (line ~91)
- `dishService.ts` sends the update to Supabase (line ~176)
- Real-time subscription updates the UI automatically

### 2. Using VS Code (For Code Explanation)
**Best for:** Explaining the code structure to the teacher

**Files to show:**

**A. `src/services/dishService.ts` (Line ~176)**
```typescript
async updateDish(id: string, updates: Partial<...>) {
  // This function updates the database
  // 'updates' contains the new price or name
  const row = mapDishToRow(updates);
  await supabase.from(TABLE_NAME).update(row).eq('id', id);
}
```
**Explain:** This is the backend function that actually changes data in the database.

**B. `src/components/DishForm.tsx` (Line ~28)**
```typescript
export function DishForm({ isOpen, onClose, editingDish }: DishFormProps) {
  // This is the form users see
  // When editing, editingDish contains the current data
}
```
**Explain:** This is the frontend form where users input changes.

**C. `src/App.tsx` (Line ~90)**
```typescript
const handleEdit = (dish: Dish) => {
  setEditingDish(dish);
  setIsFormOpen(true);
};
```
**Explain:** This opens the edit form when user clicks "Edit" button.

### 3. Using Supabase Dashboard (For Direct Database Access)
**Best for:** Quick data changes without touching code

**Steps:**
1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to "Table Editor" → "dishes" table
4. Find the row you want to modify
5. Click "Edit" and change the price or name
6. Click "Save"
7. The web UI will update automatically (real-time)

## Data Flow Diagram

```
User clicks "Edit" button
    ↓
App.tsx: handleEdit() function
    ↓
DishForm.tsx: Opens modal with existing data
    ↓
User modifies price/name and clicks "Save"
    ↓
DishForm.tsx: handleSubmit() function
    ↓
dishService.ts: updateDish() function
    ↓
Supabase Database: Updates the row
    ↓
Real-time subscription: Notifies all connected clients
    ↓
UI updates automatically
```

## Key Code Locations to Show Teacher

| File | Line | Purpose |
|------|------|---------|
| `src/services/dishService.ts` | ~176 | `updateDish()` - the function that actually updates the database |
| `src/components/DishForm.tsx` | ~28 | The form component where users make changes |
| `src/components/DishForm.tsx` | ~91 | `handleSubmit()` - saves the form data |
| `src/App.tsx` | ~90 | `handleEdit()` - opens the edit form |
| `src/components/DishList.tsx` | ~93 | `handleDelete()` - shows how to delete items |

## Recommended Presentation Flow

1. **Start with Web UI Demo** - Show the easiest way first
2. **Explain the Code** - Open VS Code and show the key functions
3. **Show the Data Flow** - Trace through the code from button click to database update
4. **Mention Supabase Dashboard** - Explain that data can also be changed directly in the database

## Important Concepts to Explain

1. **Service Layer Pattern** - Components don't talk directly to database, they use `dishService`
2. **Real-time Updates** - When database changes, UI updates automatically via subscriptions
3. **Partial Updates** - Only changed fields are sent to the database (not the entire object)
4. **Row Level Security (RLS)** - Users can only edit their own dishes (security feature)
