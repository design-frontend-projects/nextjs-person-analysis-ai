import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

// Color code mappings
const EYE_COLOR_CODES: Record<string, { name: string; nameAr: string; hex: string }> = {
  'brown': { name: 'Brown', nameAr: 'بني', hex: '#8B4513' },
  'dark brown': { name: 'Dark Brown', nameAr: 'بني داكن', hex: '#5C3317' },
  'light brown': { name: 'Light Brown', nameAr: 'بني فاتح', hex: '#C4A484' },
  'black': { name: 'Black', nameAr: 'أسود', hex: '#1A1A1A' },
  'blue': { name: 'Blue', nameAr: 'أزرق', hex: '#3498DB' },
  'dark blue': { name: 'Dark Blue', nameAr: 'أزرق داكن', hex: '#1A365D' },
  'light blue': { name: 'Light Blue', nameAr: 'أزرق فاتح', hex: '#85C1E9' },
  'green': { name: 'Green', nameAr: 'أخضر', hex: '#2ECC71' },
  'dark green': { name: 'Dark Green', nameAr: 'أخضر داكن', hex: '#145A32' },
  'light green': { name: 'Light Green', nameAr: 'أخضر فاتح', hex: '#90EE90' },
  'hazel': { name: 'Hazel', nameAr: 'بندقي', hex: '#D2691E' },
  'gray': { name: 'Gray', nameAr: 'رمادي', hex: '#95A5A6' },
  'amber': { name: 'Amber', nameAr: 'كهرماني', hex: '#FFBF00' },
  'amber brown': { name: 'Amber Brown', nameAr: 'كهرماني بني', hex: '#CD853F' },
};

const SKIN_TONE_CODES: Record<string, { name: string; nameAr: string; hex: string }> = {
  'very fair': { name: 'Very Fair', nameAr: 'فاتح جداً', hex: '#FFE0BD' },
  'fair': { name: 'Fair', nameAr: 'فاتح', hex: '#FFD1A4' },
  'light': { name: 'Light', nameAr: 'فاتح', hex: '#F5D0A9' },
  'light medium': { name: 'Light Medium', nameAr: 'فاتح متوسط', hex: '#F1C27B' },
  'medium': { name: 'Medium', nameAr: 'متوسط', hex: '#E0AC69' },
  'medium tan': { name: 'Medium Tan', nameAr: 'متوسط برونزي', hex: '#DEB887' },
  'olive': { name: 'Olive', nameAr: 'زيتوني', hex: '#A98467' },
  'olive light': { name: 'Light Olive', nameAr: 'زيتوني فاتح', hex: '#B5651D' },
  'tan': { name: 'Tan', nameAr: 'بني محروق', hex: '#D2691E' },
  'dark tan': { name: 'Dark Tan', nameAr: 'بني محروق داكن', hex: '#8B4513' },
  'medium brown': { name: 'Medium Brown', nameAr: 'بني متوسط', hex: '#A0522D' },
  'brown': { name: 'Brown', nameAr: 'بني', hex: '#8B4513' },
  'dark brown': { name: 'Dark Brown', nameAr: 'بني داكن', hex: '#5C3317' },
  'very dark brown': { name: 'Very Dark Brown', nameAr: 'بني داكن جداً', hex: '#3E2723' },
  'very dark': { name: 'Very Dark', nameAr: 'داكن جداً', hex: '#1A1A1A' },
  'ebony': { name: 'Ebony', nameAr: 'أبنوسي', hex: '#0D0D0D' },
};

export async function POST(request: NextRequest) {
  try {
    const { imageBase64, language = 'en' } = await request.json();

    if (!imageBase64) {
      return NextResponse.json({ error: 'Image is required' }, { status: 400 });
    }

    const zai = await ZAI.create();

    const prompt = `Analyze this face/skin photo comprehensively. Provide your detailed analysis in the following JSON format:
{
  "eyeColor": "eye color name from this list: 'brown', 'dark brown', 'light brown', 'black', 'blue', 'dark blue', 'light blue', 'green', 'dark green', 'light green', 'hazel', 'gray', 'amber', 'amber brown'",
  "eyeColorHex": "approximate HEX color code (e.g., '#8B4513', '#3498DB')",
  "skinTone": "skin tone from this list: 'very fair', 'fair', 'light', 'light medium', 'medium', 'medium tan', 'olive', 'olive light', 'tan', 'dark tan', 'medium brown', 'brown', 'dark brown', 'very dark brown', 'very dark', 'ebony'",
  "skinToneHex": "approximate HEX color code (e.g., '#FFE0BD', '#E0AC69')",
  "skinType": "skin type (e.g., 'oily', 'dry', 'combination', 'normal', 'sensitive')",
  "skinCondition": "overall condition (e.g., 'good', 'fair', 'dehydrated', 'congested', 'clear', 'glowing')",
  "visibleConcerns": ["array of visible concerns (e.g., 'acne', 'wrinkles', 'dark spots', 'redness', 'dry patches', 'hyperpigmentation')"],
  "texture": "skin texture description (e.g., 'smooth', 'rough', 'uneven', 'porous', 'tight')",
  "hydrationLevel": "estimated hydration (e.g., 'well-hydrated', 'normal', 'dehydrated', 'very dry')",
  "estimatedAge": "estimated age range (e.g., '18-25', '26-35', '36-45', '46+')",
  "facialFeatures": {
    "skinBrightness": "brightness level (e.g., 'dull', 'normal', 'radiant', 'glowing')",
    "evenness": "skin evenness (e.g., 'even', 'slightly uneven', 'patchy')",
    "pores": "pore appearance (e.g., 'small', 'medium', 'large', 'visible')",
    "fineLines": "presence of fine lines (e.g., 'none', 'few', 'moderate', 'many')"
  },
  "personalizedTips": [
    "first specific skincare tip based on analysis",
    "second tip targeting identified concern",
    "third general advice",
    "fourth lifestyle recommendation"
  ]
}

IMPORTANT COLOR ANALYSIS INSTRUCTIONS:
1. **EYE COLOR**: Identify eye color and provide approximate HEX code from these options:
   - Eye colors: brown, dark brown, light brown, black, blue, dark blue, light blue, green, dark green, light green, hazel, gray, amber, amber brown

2. **SKIN TONE**: Identify skin tone and provide approximate HEX code from these options:
   - Skin tones: very fair, fair, light, light medium, medium, medium tan, olive, olive light, tan, dark tan, medium brown, brown, dark brown, very dark brown, very dark, ebony

3. Be specific with HEX codes (e.g., '#8B4513' for brown eyes, '#FFE0BD' for very fair skin)
4. Select the closest match from the provided options
5. If uncertain, choose the most similar option

TIPS SHOULD BE:
- Specific to identified concerns
- Include product recommendations when relevant
- Suggest lifestyle changes
- Recommend professional treatments if needed
- Be encouraging and positive
- Include skincare routine suggestions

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
        eyeColor: 'brown',
        eyeColorHex: '#8B4513',
        skinTone: 'medium',
        skinToneHex: '#E0AC69',
        skinType: 'normal',
        skinCondition: 'good',
        visibleConcerns: [],
        texture: 'normal',
        hydrationLevel: 'normal',
        estimatedAge: '18-25',
        facialFeatures: {
          skinBrightness: 'normal',
          evenness: 'even',
          pores: 'small',
          fineLines: 'few',
        },
        personalizedTips: [
          'Maintain a consistent skincare routine',
          'Use sunscreen daily for UV protection',
          'Stay hydrated and eat antioxidant-rich foods',
          'Consider consulting a dermatologist for personalized advice',
        ],
      };
    }

    // Look up color codes
    const eyeColorData = EYE_COLOR_CODES[analysis.eyeColor.toLowerCase()] || {
      name: analysis.eyeColor,
      nameAr: 'غير معروف',
      hex: analysis.eyeColorHex || '#8B4513',
    };

    const skinToneData = SKIN_TONE_CODES[analysis.skinTone?.toLowerCase()] || {
      name: analysis.skinTone,
      nameAr: 'غير معروف',
      hex: analysis.skinToneHex || '#E0AC69',
    };

    return NextResponse.json({
      ...analysis,
      eyeColorData,
      skinToneData,
    });
  } catch (error) {
    console.error('Enhanced skin analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze skin', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
