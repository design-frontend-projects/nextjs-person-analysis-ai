import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Get or create demo user
    let user = await db.user.findFirst({
      where: { email: 'demo@fitness.com' },
    });

    if (!user) {
      user = await db.user.create({
        data: {
          email: 'demo@fitness.com',
          name: 'Demo User',
        },
      });
    }

    // Get user's data
    const macros = await db.dailyMacro.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
      take: 30,
    });

    const habits = await db.habit.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const photos = await db.progressPhoto.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const foodAnalyses = await db.foodAnalysis.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    // Parse vegetables and fruits from JSON strings
    const parsedFoodAnalyses = foodAnalyses.map(analysis => ({
      ...analysis,
      vegetables: analysis.vegetables ? JSON.parse(analysis.vegetables) : [],
      fruits: analysis.fruits ? JSON.parse(analysis.fruits) : [],
    }));

    const feedback = await db.dailyFeedback.findFirst({
      where: {
        userId: user.id,
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    });

    return NextResponse.json({
      user,
      foodAnalyses: parsedFoodAnalyses,
      macros,
      habits,
      photos,
      feedback,
    });
  } catch (error) {
    console.error('Error fetching user data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { type, data } = await request.json();

    // Get or create demo user
    let user = await db.user.findFirst({
      where: { email: 'demo@fitness.com' },
    });

    if (!user) {
      user = await db.user.create({
        data: {
          email: 'demo@fitness.com',
          name: 'Demo User',
        },
      });
    }

    switch (type) {
      case 'food-analysis':
        const foodAnalysis = await db.foodAnalysis.create({
          data: {
            userId: user.id,
            ...data,
            vegetables: data.vegetables ? JSON.stringify(data.vegetables) : null,
            fruits: data.fruits ? JSON.stringify(data.fruits) : null,
          },
        });
        return NextResponse.json({
          ...foodAnalysis,
          vegetables: data.vegetables || [],
          fruits: data.fruits || [],
        });

      case 'macro':
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const existingMacro = await db.dailyMacro.findFirst({
          where: {
            userId: user.id,
            date: {
              gte: today,
            },
          },
        });

        let macro;
        if (existingMacro) {
          macro = await db.dailyMacro.update({
            where: { id: existingMacro.id },
            data: data,
          });
        } else {
          macro = await db.dailyMacro.create({
            data: {
              userId: user.id,
              date: new Date(),
              ...data,
            },
          });
        }
        return NextResponse.json(macro);

      case 'habit':
        const habit = await db.habit.create({
          data: {
            userId: user.id,
            ...data,
          },
        });
        return NextResponse.json(habit);

      case 'progress-photo':
        const photo = await db.progressPhoto.create({
          data: {
            userId: user.id,
            ...data,
          },
        });
        return NextResponse.json(photo);

      case 'feedback':
        const existingFeedback = await db.dailyFeedback.findFirst({
          where: {
            userId: user.id,
            date: {
              gte: new Date(new Date().setHours(0, 0, 0, 0)),
            },
          },
        });

        let feedbackRecord;
        if (existingFeedback) {
          feedbackRecord = await db.dailyFeedback.update({
            where: { id: existingFeedback.id },
            data: { feedback: data.feedback },
          });
        } else {
          feedbackRecord = await db.dailyFeedback.create({
            data: {
              userId: user.id,
              date: new Date(),
              feedback: data.feedback,
            },
          });
        }
        return NextResponse.json(feedbackRecord);

      case 'user-data':
        const updatedUser = await db.user.update({
          where: { id: user.id },
          data: {
            height: data.height,
            weight: data.weight,
            goalWeight: data.goalWeight,
          },
        });
        return NextResponse.json(updatedUser);

      default:
        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }
  } catch (error) {
    console.error('Error saving user data:', error);
    return NextResponse.json(
      { error: 'Failed to save data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
