import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const { macros, habits, height, weight, goalWeight } = await request.json();

    const zai = await ZAI.create();

    // Calculate today's totals
    const today = new Date().toISOString().split('T')[0];
    const todayMacro = macros?.find(
      (m: any) => new Date(m.date).toISOString().split('T')[0] === today
    );

    const completedHabits = habits?.filter((h: any) => h.completed).length || 0;
    const totalHabits = habits?.length || 0;

    const prompt = `You are an AI fitness coach providing personalized daily feedback. Generate an encouraging and actionable message based on the following data:

Today's Nutritional Intake:
- Calories: ${todayMacro?.calories || 0} kcal (goal: 2000)
- Carbs: ${todayMacro?.carbs || 0}g
- Protein: ${todayMacro?.protein || 0}g (goal: 150g)
- Fat: ${todayMacro?.fat || 0}g

Habit Progress: ${completedHabits}/${totalHabits} completed today

Body Stats:
- Current Weight: ${weight || 'Not set'} kg
- Goal Weight: ${goalWeight || 'Not set'} kg
- Height: ${height || 'Not set'} cm

Please provide:
1. A brief summary of today's progress
2. Specific praise for achievements
3. 2-3 actionable suggestions for improvement
4. An encouraging closing statement

Keep the tone friendly, motivating, and professional. Keep the response under 200 words.`;

    const response = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: 'You are a professional fitness and nutrition coach who provides personalized, encouraging feedback.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      thinking: { type: 'disabled' },
    });

    const feedback = response.choices[0]?.message?.content || 'No feedback generated.';

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error('Feedback generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate feedback', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
