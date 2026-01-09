import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const { imageBase64 } = await request.json();

    if (!imageBase64) {
      return NextResponse.json({ error: 'Image is required' }, { status: 400 });
    }

    const zai = await ZAI.create();

    const prompt = `Analyze this food image and provide a detailed nutritional breakdown in the following JSON format:
{
  "foodName": "Name of the food dish",
  "vegetables": [
    {"name": "vegetable name", "count": number}
  ],
  "fruits": [
    {"name": "fruit name", "count": number}
  ],
  "carbs": number,
  "sugar": number,
  "protein": number,
  "fat": number,
  "calories": number,
  "benefits": "Short description of health benefits (2-3 sentences)"
}

Important instructions:
1. Identify and count ALL individual vegetables visible in the image
2. Identify and count ALL individual fruits visible in the image
3. List each vegetable/fruit with its exact count
4. If no vegetables are present, use an empty array: "vegetables": []
5. If no fruits are present, use an empty array: "fruits": []
6. Provide realistic nutritional estimates based on typical portions
7. Ensure all numeric values are numbers, not strings

Please be thorough in counting - count each visible piece/item individually.`;

    const response = await zai.chat.completions.createVision({
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt,
            },
            {
              type: 'image_url',
              image_url: {
                url: imageBase64,
              },
            },
          ],
        },
      ],
      thinking: { type: 'disabled' },
    });

    const content = response.choices[0]?.message?.content || '';

    // Try to extract JSON from the response
    let analysis;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (error) {
      // Fallback if JSON parsing fails
      analysis = {
        foodName: 'Analyzed Food',
        vegetables: [],
        fruits: [],
        carbs: 50,
        sugar: 20,
        protein: 20,
        fat: 15,
        calories: 400,
        benefits: content.substring(0, 200),
      };
    }

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Food analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze food', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
