# AI-Powered Fitness & Nutrition Coach

A comprehensive, modern fitness application built with Next.js 15, featuring AI-powered food analysis, 3D visualization, habit coaching, and personalized feedback.

## 🌟 Features

### 1. **Food Analysis with AI**
- Upload food images and get instant nutritional breakdown
- AI analyzes carbs, sugar, protein, fat, and calories
- Get health benefits and dietary insights
- Uses Vision Language Model (VLM) for accurate analysis

### 2. **3D Food Visualization**
- Interactive 3D models of analyzed foods
- Touch/click to view nutritional details
- Rotate, zoom, and explore in 3D space
- Built with Three.js and React Three Fiber

### 3. **AR/VR Body Measurement**
- Upload body photo for AI analysis
- Get estimated height and weight measurements
- Simulated AR/VR technology for fitness tracking

### 4. **Macro Tracking**
- Track daily calories, carbs, protein, and fat
- Visual progress bars toward daily goals
- Automatic updates from food analysis

### 5. **Habit Coaching**
- Create daily and weekly habits
- Track completion with visual indicators
- Build healthy routines over time

### 6. **Progress Gallery**
- Upload progress photos
- Track before/after transformations
- Weekly and monthly photo memories
- Date and weight tracking

### 7. **AI Daily Feedback**
- Personalized feedback based on your daily activities
- Encouraging and actionable suggestions
- Powered by Large Language Model (LLM)

### 8. **User Statistics**
- Track height, current weight, and goal weight
- Monitor progress over time
- Personal fitness dashboard

## 🚀 Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (New York style)
- **State Management**: Zustand
- **3D Graphics**: Three.js, React Three Fiber, React Three Drei
- **AI**: z-ai-web-dev-sdk (VLM & LLM)
- **Database**: Prisma ORM with SQLite
- **Forms**: React Hook Form
- **Charts**: Recharts

## 📦 Installation

```bash
# Install dependencies
bun install

# Push database schema
bun run db:push

# Run development server
bun run dev
```

## 🎯 Usage

1. **Analyze Food**:
   - Go to the "Food Analysis" tab
   - Upload a photo of your meal
   - Click "Analyze with AI"
   - View nutritional breakdown and 3D visualization

2. **Measure Body**:
   - Go to the "Body Scan" tab
   - Upload a full-body photo
   - Click "Analyze Body Measurements"
   - Get estimated height and weight

3. **Track Macros**:
   - View your daily macro intake in the "Macros" tab
   - Progress bars show daily goals
   - Automatically updated when you analyze food

4. **Build Habits**:
   - Go to the "Habits" tab
   - Add new habits with title and frequency
   - Check off completed habits
   - Track your daily consistency

5. **Monitor Progress**:
   - Upload progress photos in the "Progress" tab
   - Add notes for each photo
   - Generate AI feedback based on your activities

## 🎨 Design Features

- **Responsive Design**: Mobile-first approach
- **Dark Mode Support**: Theme-aware components
- **Gradient Backgrounds**: Beautiful visual design
- **Smooth Animations**: Framer Motion transitions
- **Touch-Friendly**: Minimum 44px touch targets
- **Accessibility**: ARIA labels and keyboard navigation

## 📱 API Endpoints

### POST `/api/fitness/analyze-food`
Analyzes food images using VLM
- Body: `{ imageBase64: string }`
- Returns: Nutritional breakdown

### POST `/api/fitness/analyze-body`
Analyzes body photos for measurements
- Body: `{ imageBase64: string }`
- Returns: Height and weight estimates

### POST `/api/fitness/feedback`
Generates personalized daily feedback
- Body: `{ macros, habits, height, weight, goalWeight }`
- Returns: AI-generated feedback

### GET/POST `/api/fitness/user`
Manages user data
- GET: Retrieves user data (macros, habits, photos, feedback)
- POST: Saves user data (food analysis, macros, habits, photos, feedback)

## 🗃️ Database Schema

### User
- Height, weight, goal weight
- Relations to all other models

### FoodAnalysis
- Image and nutritional data
- AI-generated benefits

### DailyMacro
- Daily calorie and macronutrient tracking
- Unique per user per day

### Habit
- Title, description, frequency
- Completion tracking

### ProgressPhoto
- Image with notes and weight
- Period tracking (before/after/monthly/weekly)

### DailyFeedback
- AI-generated personalized feedback
- One per user per day

## 🤖 AI Integration

### Vision Language Model (VLM)
Used for:
- Food image analysis
- Nutritional breakdown
- Body measurement estimation

### Large Language Model (LLM)
Used for:
- Personalized daily feedback
- Encouraging suggestions
- Progress summaries

## 🎓 How It Works

1. **Food Analysis Flow**:
   ```
   User uploads image → VLM analyzes → Nutritional data extracted
   → Stored in database → Displayed with 3D visualization
   ```

2. **3D Visualization**:
   ```
   Food type detected → Appropriate 3D model rendered
   → Nutrient labels added → Interactive controls enabled
   ```

3. **Habit System**:
   ```
   User creates habit → Stored in database
   → Completion tracked → Progress visualized
   ```

4. **Feedback Generation**:
   ```
   Daily data collected → LLM generates personalized feedback
   → Encouraging tone → Actionable suggestions
   ```

## 🎯 Future Enhancements

- [ ] Recipe recommendations based on nutrition goals
- [ ] Workout plan integration
- [ ] Social features for sharing progress
- [ ] Advanced AR body tracking with camera
- [ ] Meal planning and grocery lists
- [ ] Water tracking
- [ ] Sleep tracking integration

## 📄 License

MIT License - Feel free to use and modify for your fitness journey!

## 🙏 Acknowledgments

- Built with Next.js 15
- UI components from shadcn/ui
- 3D graphics with Three.js ecosystem
- AI capabilities from z-ai-web-dev-sdk
