# ⏰ Day 51: Assignment Deadline Manager

A sleek, real-time deadline tracker built with vanilla JavaScript that helps students manage assignments with live countdowns and visual urgency indicators.


## Overview

**Day 51** of the 90 Days Challenge tackles a common pain point in education: **students missing assignment deadlines**. This solution provides a visual, interactive deadline manager that displays live countdowns, color-coded urgency levels, and an intuitive interface for tracking multiple assignments.

The application demonstrates how vanilla JavaScript can create a responsive, real-time experience without relying on external libraries or frameworks.

## Features

### Core Functionality
- **Live Countdown Timers** – Updates every second with precise time remaining
- **Smart Urgency Coloring** – Visual feedback based on deadline proximity:
  - 🟢 **Green** – More than 24 hours remaining
  - 🟡 **Orange** – Less than 24 hours remaining  
  - 🔴 **Red** – Less than 3 hours or overdue
- **CRUD Operations** – Add and delete assignments seamlessly
- **Automatic Sorting** – Deadlines ordered by due date (closest first)

### User Experience
- **Local DateTime Picker** – Native browser input for intuitive date selection
- **Next Deadline Highlight** – Footer shows the most urgent upcoming assignment
- **Empty State Handling** – Friendly message when no assignments exist
- **Responsive Design** – Works on desktop and tablet devices
- **Glassmorphism UI** – Modern, frosted glass aesthetic

## Tech Stack

| Technology | Purpose |
|------------|---------|
| **HTML5** | Structure & semantics |
| **CSS3** | Styling, flexbox/grid layouts, glassmorphism effects |
| **Vanilla JavaScript** | All logic, DOM manipulation, real-time updates |
| **LocalStorage Ready** | Architecture supports persistence (easily addable) |

