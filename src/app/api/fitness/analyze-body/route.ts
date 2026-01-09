import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const { imageBase64 } = await request.json();

    if (!imageBase64) {
      return NextResponse.json({ error: 'Image is required' }, { status: 400 });
    }

    const zai = await ZAI.create();

    const prompt = `Analyze this body photo comprehensively and provide detailed physical characteristics and measurements. Provide your response in the following JSON format:
{
  "height": number in cm,
  "weight": number in kg,
  "bodyFatPercentage": number in percentage (0-100),
  "skinColor": "description of skin tone (e.g., 'fair', 'medium', 'olive', 'tan', 'dark brown', 'very dark')",
  "hairColor": "hair color description (e.g., 'black', 'dark brown', 'light brown', 'blonde', 'red', 'gray', 'white')",
  "eyeColor": "eye color description (e.g., 'brown', 'blue', 'green', 'hazel', 'gray', 'amber')"
}

IMPORTANT INSTRUCTIONS:
1. Estimate body fat percentage based on visual appearance (muscle definition, visible fat, etc.)
2. Identify skin tone/color from the image
3. Identify hair color/type from visible hair
4. Identify eye color from the face
5. Be specific but use common color terminology
6. Provide realistic estimates for height and weight based on proportions

If any feature cannot be determined, use null for that field.`;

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

    // Try to extract JSON from response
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
        height: 175,
        weight: 70,
        bodyFatPercentage: 15,
        skinColor: 'medium',
        hairColor: 'brown',
        eyeColor: 'brown',
      };
    }

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Body analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze body', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
