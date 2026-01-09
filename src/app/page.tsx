import { getTranslations } from '@/lib/translations';
// Rebuilt with Skin Analysis feature - 
// AI-Powered Fitness & Nutrition Coach - Main Application Component
'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useFitnessStore } from '@/store/fitness-store';
import {
  Apple,
  Dumbbell,
  TrendingUp,
  Calendar,
  Camera,
  Upload,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  BarChart3,
  List,
  Utensils,
  Carrot,
  Grape,
  Download,
  FileText,
  Ruler,
  Scale,
  User,
  Palette,
  Eye,
  Activity,
  Droplets,
  Shield,
  Smile,
  Sun,
  Sparkles as SparklesIcon,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function FitnessCoach() {
  const { toast } = useToast();
  const {
    activeTab,
    setActiveTab,
    foodAnalyses,
    addFoodAnalysis,
    selectedFoodAnalysis,
    setSelectedFoodAnalysis,
    dailyMacros,
    addDailyMacro,
    habits,
    setHabits,
    addHabit,
    toggleHabit,
    deleteHabit,
    progressPhotos,
    addProgressPhoto,
    dailyFeedback,
    setDailyFeedback,
    height,
    weight,
    goalWeight,
    bodyFatPercentage,
    skinColor,
    hairColor,
    eyeColor,
    setUserData,
    bodyAnalyses,
    addBodyAnalysis,
    selectedBodyAnalysis,
    setSelectedBodyAnalysis,
    skinAnalyses,
    addSkinAnalysis,
language,
    setLanguage,
    selectedSkinAnalysis,
    setSelectedSkinAnalysis,
    setSkinAnalyses,
  } = useFitnessStore();

  const [foodImage, setFoodImage] = useState<string>('');
  const [analyzingFood, setAnalyzingFood] = useState(false);
  const [bodyImage, setBodyImage] = useState<string>('');
  const [analyzingBody, setAnalyzingBody] = useState(false);
  const [skinImage, setSkinImage] = useState<string>('');
  const [analyzingSkin, setAnalyzingSkin] = useState(false);
  const [newHabit, setNewHabit] = useState({ title: '', description: '', frequency: 'daily' });
  const [progressNotes, setProgressNotes] = useState('');
  const [generatingFeedback, setGeneratingFeedback] = useState(false);

  // Load initial data
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const response = await fetch('/api/fitness/user');
      if (response.ok) {
        const data = await response.json();
        if (data.macros) setDailyMacros(data.macros);
        if (data.habits) setHabits(data.habits);
        if (data.foodAnalyses) {
          data.foodAnalyses.forEach((food: any) => addFoodAnalysis(food));
        }
        if (data.photos) {
          data.photos.forEach((photo: any) => addProgressPhoto(photo));
        }
        if (data.feedback) setDailyFeedback(data.feedback.feedback);
        if (data.user) {
          setUserData({
            height: data.user.height,
            weight: data.user.weight,
            goalWeight: data.user.goalWeight,
            bodyFatPercentage: data.user.bodyFatPercentage,
            skinColor: data.user.skinColor,
            hairColor: data.user.hairColor,
            eyeColor: data.user.eyeColor,
          });
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  // Food Analysis
  const handleFoodImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFoodImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeFood = async () => {
    if (!foodImage) {
      toast({
        title: 'No image selected',
        description: 'Please upload a food image first.',
        variant: 'destructive',
      });
      return;
    }

    setAnalyzingFood(true);
    try {
      const response = await fetch('/api/fitness/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: foodImage }),
      });

      if (!response.ok) throw new Error('Failed to analyze food');

      const analysis = await response.json();
      const foodAnalysis = {
        id: Date.now().toString(),
        imageBase64: foodImage,
        ...analysis,
        createdAt: new Date(),
      };

      addFoodAnalysis(foodAnalysis);
      setSelectedFoodAnalysis(foodAnalysis);

      // Update daily macros
      const today = new Date().toISOString().split('T')[0];
      const existingMacro = dailyMacros.find((m) =>
        new Date(m.date).toISOString().split('T')[0] === today
      );

      const macroData = {
        carbs: analysis.carbs || 0,
        protein: analysis.protein || 0,
        fat: analysis.fat || 0,
        calories: analysis.calories || 0,
      };

      if (existingMacro) {
        addDailyMacro({
          ...existingMacro,
          carbs: existingMacro.carbs + macroData.carbs,
          protein: existingMacro.protein + macroData.protein,
          fat: existingMacro.fat + macroData.fat,
          calories: existingMacro.calories + macroData.calories,
        });
      } else {
        addDailyMacro({
          id: Date.now().toString(),
          date: new Date(),
          ...macroData,
        });
      }

      toast({
        title: 'Food analyzed!',
        description: `${analysis.foodName || 'Food'} analyzed successfully.`,
      });
    } catch (error) {
      toast({
        title: 'Analysis failed',
        description: error instanceof Error ? error.message : 'Failed to analyze food',
        variant: 'destructive',
      });
    } finally {
      setAnalyzingFood(false);
    }
  };

  // Body Measurement (Simulated AR)
  const handleBodyImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBodyImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeBody = async () => {
    if (!bodyImage) {
      toast({
        title: 'No image selected',
        description: 'Please upload a body photo first.',
        variant: 'destructive',
      });
      return;
    }

    setAnalyzingBody(true);
    try {
      const response = await fetch('/api/fitness/analyze-body', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: bodyImage }),
      });

      if (!response.ok) throw new Error('Failed to analyze body');

      const analysis = await response.json();
      const bodyAnalysis = {
        id: Date.now().toString(),
        imageBase64: bodyImage,
        ...analysis,
        createdAt: new Date(),
      };

      setUserData({
        height: analysis.height,
        weight: analysis.weight,
        bodyFatPercentage: analysis.bodyFatPercentage,
        skinColor: analysis.skinColor,
        hairColor: analysis.hairColor,
        eyeColor: analysis.eyeColor,
      });
      addBodyAnalysis(bodyAnalysis);
      setSelectedBodyAnalysis(bodyAnalysis);

      toast({
        title: 'Body analyzed!',
        description: `Height: ${analysis.height}cm, Weight: ${analysis.weight}kg`,
      });
    } catch (error) {
      toast({
        title: 'Analysis failed',
        description: error instanceof Error ? error.message : 'Failed to analyze body',
        variant: 'destructive',
      });
    } finally {
      setAnalyzingBody(false);
    }
  };

  // Skin Analysis
  const handleSkinImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSkinImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeSkin = async () => {
    if (!skinImage) {
      toast({
        title: 'No image selected',
        description: 'Please upload a skin/face photo first.',
        variant: 'destructive',
      });
      return;
    }

    setAnalyzingSkin(true);
    try {
      const response = await fetch('/api/fitness/skin-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: skinImage }),
      });

      if (!response.ok) throw new Error('Failed to analyze skin');

      const analysis = await response.json();
      const skinAnalysis = {
        id: Date.now().toString(),
        imageBase64: skinImage,
        ...analysis,
        createdAt: new Date(),
      };

      addSkinAnalysis(skinAnalysis);
      setSelectedSkinAnalysis(skinAnalysis);

      toast({
        title: 'Skin analyzed!',
        description: 'Your skin analysis is ready.',
      });
    } catch (error) {
      toast({
        title: 'Analysis failed',
        description: error instanceof Error ? error.message : 'Failed to analyze skin',
        variant: 'destructive',
      });
    } finally {
      setAnalyzingSkin(false);
    }
  };

  // Habits
  const addNewHabit = () => {
    if (!newHabit.title.trim()) {
      toast({
        title: 'Title required',
        description: 'Please enter a habit title.',
        variant: 'destructive',
      });
      return;
    }

    const habit = {
      id: Date.now().toString(),
      title: newHabit.title,
      description: newHabit.description,
      frequency: newHabit.frequency,
      completed: false,
      dueDate: new Date(),
    };

    addHabit(habit);
    setNewHabit({ title: '', description: '', frequency: 'daily' });
    toast({ title: 'Habit added!', description: 'New habit has been created.' });
  };

  // Progress Photos
  const handleProgressPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const photo = {
          id: Date.now().toString(),
          imageBase64: reader.result as string,
          notes: progressNotes,
          weight,
          period: 'progress' as const,
          createdAt: new Date(),
        };
        addProgressPhoto(photo);
        setProgressNotes('');
        toast({ title: 'Photo saved!', description: 'Progress photo has been saved.' });
      };
      reader.readAsDataURL(file);
    }
  };

  // Generate AI Feedback
  const generateFeedback = async () => {
    setGeneratingFeedback(true);
    try {
      const response = await fetch('/api/fitness/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          macros: dailyMacros,
          habits,
          height,
          weight,
          goalWeight,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate feedback');

      const data = await response.json();
      setDailyFeedback(data.feedback);
      toast({ title: 'Feedback generated!', description: 'Your personalized feedback is ready.' });
    } catch (error) {
      toast({
        title: 'Generation failed',
        description: error instanceof Error ? error.message : 'Failed to generate feedback',
        variant: 'destructive',
      });
    } finally {
      setGeneratingFeedback(false);
    }
  };

  // Export Functions
  const exportToCSV = () => {
    if (foodAnalyses.length === 0) {
      toast({
        title: 'No data to export',
        description: 'Please analyze some food items first.',
        variant: 'destructive',
      });
      return;
    }

    // Create CSV header
    const headers = [
      'Date',
      'Food Name',
      'Calories',
      'Carbs (g)',
      'Protein (g)',
      'Fat (g)',
      'Sugar (g)',
      'Vegetables',
      'Fruits',
    ];

    // Create CSV rows
    const rows = foodAnalyses.map((food) => {
      const vegList = food.vegetables
        ? food.vegetables.map((v: any) => `${v.name} (${v.count})`).join('; ')
        : '';
      const fruitList = food.fruits
        ? food.fruits.map((f: any) => `${f.name} (${f.count})`).join('; ')
        : '';

      return [
        new Date(food.createdAt).toLocaleDateString(),
        food.foodName || 'Unknown',
        food.calories || 0,
        food.carbs || 0,
        food.protein || 0,
        food.fat || 0,
        food.sugar || 0,
        `"${vegList}"`,
        `"${fruitList}"`,
      ].join(',');
    });

    // Combine header and rows
    const csvContent = [headers.join(','), ...rows].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `food-analysis-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({ title: 'CSV Exported!', description: 'Your food analysis data has been downloaded.' });
  };

  const exportToPDF = () => {
    if (foodAnalyses.length === 0) {
      toast({
        title: 'No data to export',
        description: 'Please analyze some food items first.',
        variant: 'destructive',
      });
      return;
    }

    // Create table data
    const tableData = foodAnalyses.map((food, index) => {
      const vegList = food.vegetables
        ? food.vegetables.map((v: any) => `${v.name} (${v.count})`).join(', ')
        : 'None';
      const fruitList = food.fruits
        ? food.fruits.map((f: any) => `${f.name} (${f.count})`).join(', ')
        : 'None';

      return [
        index + 1,
        new Date(food.createdAt).toLocaleDateString(),
        food.foodName || 'Unknown',
        food.calories || 0,
        food.carbs || 0,
        food.protein || 0,
        food.fat || 0,
        food.sugar || 0,
        vegList,
        fruitList,
      ];
    });

    // Create PDF document
    const doc = new jsPDF();

    // Add title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Food Analysis Report', 14, 15);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 23);

    // Add table
    autoTable(doc, {
      head: ['#', 'Date', 'Food', 'Cal', 'Carbs', 'Prot', 'Fat', 'Sugar', 'Vegetables', 'Fruits'],
      body: tableData,
      startY: 35,
      theme: 'grid',
      headStyles: {
        fillColor: [16, 185, 129],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      columnStyles: [
        { cellWidth: 10 },
        { cellWidth: 25 },
        { cellWidth: 30 },
        { cellWidth: 18 },
        { cellWidth: 18 },
        { cellWidth: 18 },
        { cellWidth: 18 },
        { cellWidth: 18 },
        { cellWidth: 50 },
        { cellWidth: 50 },
      ],
    });

    // Add summary
    const totalPages = doc.internal.getNumberOfPages();
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(
      `Total Items: ${foodAnalyses.length}`,
      14,
      doc.lastAutoTable.finalY + 10
    );
    doc.setFont('helvetica', 'normal');
    doc.text(`Pages: ${totalPages}`, 180, doc.lastAutoTable.finalY + 10);

    // Save PDF
    doc.save(`food-analysis-${new Date().toISOString().split('T')[0]}.pdf`);

    toast({ title: 'PDF Exported!', description: 'Your food analysis data has been downloaded.' });
  };

  // Calculate today's macros
  const today = new Date().toISOString().split('T')[0];
  const todayMacros = dailyMacros.find((m) =>
    new Date(m.date).toISOString().split('T')[0] === today
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
            AI-Powered Fitness & Nutrition Coach
          </h1>
          <p className="text-muted-foreground">
            Your intelligent companion for nutrition tracking, fitness coaching, skin analysis, and progress monitoring
          </p>
        </div>

        {/* User Stats */}
        <Card className="mb-8 border-emerald-200 dark:border-emerald-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              Your Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Height (cm)</label>
              <Input
                type="number"
                value={height || ''}
                onChange={(e) => setUserData({ height: parseFloat(e.target.value) })}
                placeholder="175"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Current Weight (kg)</label>
              <Input
                type="number"
                value={weight || ''}
                onChange={(e) => setUserData({ weight: parseFloat(e.target.value) })}
                placeholder="70"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Goal Weight (kg)</label>
              <Input
                type="number"
                value={goalWeight || ''}
                onChange={(e) => setUserData({ goalWeight: parseFloat(e.target.value) })}
                placeholder="65"
              />
            </div>
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-6">
            <TabsTrigger value="food" className="flex items-center gap-2">
              <Apple className="h-4 w-4" />
              Food Analysis
            </TabsTrigger>
            <TabsTrigger value="body" className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Body Scan
            </TabsTrigger>
            <TabsTrigger value="skin" className="flex items-center gap-2">
              <Droplets className="h-4 w-4" />
              Skin Analysis
            </TabsTrigger>
            <TabsTrigger value="macros" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Macros
            </TabsTrigger>
            <TabsTrigger value="habits" className="flex items-center gap-2">
              <Dumbbell className="h-4 w-4" />
              Habits
            </TabsTrigger>
            <TabsTrigger value="progress" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Progress
            </TabsTrigger>
          </TabsList>

          {/* Food Analysis Tab */}
          <TabsContent value="food" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Upload Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5 text-emerald-600" />
                    Upload Food Image
                  </CardTitle>
                  <CardDescription>
                    Take a photo of your meal and let AI analyze its nutritional content
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleFoodImageUpload}
                      className="cursor-pointer"
                      disabled={analyzingFood}
                    />
                  </div>
                  {foodImage && (
                    <div className="rounded-lg overflow-hidden">
                      <img src={foodImage} alt="Uploaded food" className="w-full h-48 object-cover" />
                    </div>
                  )}
                  <Button
                    onClick={analyzeFood}
                    disabled={!foodImage || analyzingFood}
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                  >
                    {analyzingFood ? 'Analyzing...' : (
                      <>
                        <SparklesIcon className="mr-2 h-4 w-4" />
                        Analyze with AI
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Food Items List */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <List className="h-5 w-5 text-emerald-600" />
                    Food Items
                  </CardTitle>
                  <CardDescription>
                    View all analyzed food items and their details
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {foodAnalyses.length > 0 ? (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {foodAnalyses.map((food) => (
                        <div
                          key={food.id}
                          className={`p-4 rounded-lg border transition-colors cursor-pointer ${
                            selectedFoodAnalysis?.id === food.id
                              ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800'
                              : 'bg-background hover:bg-muted'
                          }`}
                          onClick={() => setSelectedFoodAnalysis(food)}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Utensils className="h-4 w-4 text-emerald-600" />
                              <h3 className="font-semibold">{food.foodName || 'Unknown Food'}</h3>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {new Date(food.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-2 text-sm">
                            <div className="bg-blue-50 dark:bg-blue-950 p-2 rounded text-center">
                              <div className="font-bold text-blue-600">{food.carbs || 0}g</div>
                              <div className="text-xs text-muted-foreground">Carbs</div>
                            </div>
                            <div className="bg-purple-50 dark:bg-purple-950 p-2 rounded text-center">
                              <div className="font-bold text-purple-600">{food.protein || 0}g</div>
                              <div className="text-xs text-muted-foreground">Protein</div>
                            </div>
                            <div className="bg-orange-50 dark:bg-orange-950 p-2 rounded text-center">
                              <div className="font-bold text-orange-600">{food.sugar || 0}g</div>
                              <div className="text-xs text-muted-foreground">Sugar</div>
                            </div>
                            <div className="bg-emerald-50 dark:bg-emerald-950 p-2 rounded text-center">
                              <div className="font-bold text-emerald-600">{food.calories || 0}</div>
                              <div className="text-xs text-muted-foreground">Calories</div>
                            </div>
                          </div>
                          {(food.vegetables?.length > 0 || food.fruits?.length > 0) && (
                            <div className="mt-3 pt-3 border-t">
                              <div className="flex items-center gap-4 text-xs">
                                {food.vegetables && food.vegetables.length > 0 && (
                                  <div className="flex items-center gap-1 text-green-600">
                                    <Carrot className="h-3 w-3" />
                                    <span>{food.vegetables.reduce((sum: number, v: any) => sum + v.count, 0)} veggies</span>
                                  </div>
                                )}
                                {food.fruits && food.fruits.length > 0 && (
                                  <div className="flex items-center gap-1 text-purple-600">
                                    <Grape className="h-3 w-3" />
                                    <span>{food.fruits.reduce((sum: number, f: any) => sum + f.count, 0)} fruits</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
                      <div className="text-center text-muted-foreground">
                        <Apple className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No food items analyzed yet. Upload and analyze your first food image!</p>
                      </div>
                    </div>
                  )}
                  {foodAnalyses.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center justify-between text-sm font-medium">
                        <span>Total Items Analyzed:</span>
                        <span className="text-2xl font-bold text-emerald-600">{foodAnalyses.length}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Export Options */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Download className="h-5 w-5 text-emerald-600" />
                    Export Data
                  </CardTitle>
                  <CardDescription>
                    Download your food analysis data in PDF or CSV format
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      onClick={exportToCSV}
                      disabled={foodAnalyses.length === 0}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <FileText className="mr-2 h-4 w-4" />
                      Export to CSV
                    </Button>
                    <Button
                      onClick={exportToPDF}
                      disabled={foodAnalyses.length === 0}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Export to PDF
                    </Button>
                  </div>
                  {foodAnalyses.length > 0 && (
                    <div className="bg-muted p-3 rounded-lg text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                          Ready to export <span className="font-semibold">{foodAnalyses.length}</span> items
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Last update: {new Date().toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  )}
                  {foodAnalyses.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-2">
                      Analyze food items first to enable export
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Analysis Results */}
            {selectedFoodAnalysis && (
              <Card className="border-emerald-200 dark:border-emerald-800">
                <CardHeader>
                  <CardTitle>Analysis Results</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-emerald-50 dark:bg-emerald-950 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-emerald-600">
                      {selectedFoodAnalysis.calories || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">Calories</div>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {selectedFoodAnalysis.carbs || 0}g
                    </div>
                    <div className="text-sm text-muted-foreground">Carbs</div>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-950 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {selectedFoodAnalysis.protein || 0}g
                    </div>
                    <div className="text-sm text-muted-foreground">Protein</div>
                  </div>
                  <div className="bg-orange-50 dark:bg-orange-950 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {selectedFoodAnalysis.sugar || 0}g
                    </div>
                    <div className="text-sm text-muted-foreground">Sugar</div>
                  </div>
                </CardContent>
                {selectedFoodAnalysis.benefits && (
                  <CardContent>
                    <div className="bg-muted p-4 rounded-lg">
                      <h4 className="font-semibold mb-2">Health Benefits</h4>
                      <p className="text-sm">{selectedFoodAnalysis.benefits}</p>
                    </div>
                  </CardContent>
                )}
                {selectedFoodAnalysis.vegetables && selectedFoodAnalysis.vegetables.length > 0 && (
                  <CardContent>
                    <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-2 mb-3">
                        <Carrot className="h-5 w-5 text-green-600" />
                        <h4 className="font-semibold text-green-700 dark:text-green-400">
                          Vegetables Detected
                        </h4>
                      </div>
                      <div className="space-y-2">
                        {selectedFoodAnalysis.vegetables.map((veg: any, index: number) => (
                          <div
                            key={index}
                            className="flex items-center justify-between bg-white dark:bg-green-900 p-2 rounded border border-green-200 dark:border-green-700"
                          >
                            <span className="font-medium text-green-700 dark:text-green-400">{veg.name}</span>
                            <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full">
                              {veg.count}x
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                )}
                {selectedFoodAnalysis.fruits && selectedFoodAnalysis.fruits.length > 0 && (
                  <CardContent>
                    <div className="bg-purple-50 dark:bg-purple-950 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
                      <div className="flex items-center gap-2 mb-3">
                        <Grape className="h-5 w-5 text-purple-600" />
                        <h4 className="font-semibold text-purple-700 dark:text-purple-400">
                          Fruits Detected
                        </h4>
                      </div>
                      <div className="space-y-2">
                        {selectedFoodAnalysis.fruits.map((fruit: any, index: number) => (
                          <div
                            key={index}
                            className="flex items-center justify-between bg-white dark:bg-purple-900 p-2 rounded border border-purple-200 dark:border-purple-700"
                          >
                            <span className="font-medium text-purple-700 dark:text-purple-400">{fruit.name}</span>
                            <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
                              {fruit.count}x
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            )}
          </TabsContent>

          {/* Body Scan Tab */}
          <TabsContent value="body" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="h-5 w-5 text-emerald-600" />
                  AI Body Measurement
                </CardTitle>
                <CardDescription>
                  Upload a photo and let AI estimate your body measurements and characteristics
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleBodyImageUpload}
                    className="cursor-pointer"
                    disabled={analyzingBody}
                  />
                </div>
                {bodyImage && (
                  <div className="rounded-lg overflow-hidden">
                    <img src={bodyImage} alt="Body measurement" className="w-full h-64 object-cover" />
                  </div>
                )}
                <Button
                  onClick={analyzeBody}
                  disabled={!bodyImage || analyzingBody}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  {analyzingBody ? 'Analyzing...' : 'Analyze Body Measurements'}
                </Button>
              </CardContent>
            </Card>

            {/* Body Analysis Results */}
            {(height || weight || bodyFatPercentage || skinColor || hairColor || eyeColor) && (
              <Card className="border-purple-200 dark:border-purple-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Scale className="h-5 w-5 text-purple-600" />
                    Analysis Results
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Measurements */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <Ruler className="h-4 w-4" />
                        <span>Estimated Height</span>
                      </div>
                      <div className="bg-emerald-50 dark:bg-emerald-950 p-4 rounded-lg text-center">
                        <div className="text-3xl font-bold text-emerald-600">
                          {height || '---'} cm
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <Scale className="h-4 w-4" />
                        <span>Estimated Weight</span>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg text-center">
                        <div className="text-3xl font-bold text-blue-600">
                          {weight || '---'} kg
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Body Fat Percentage */}
                  {bodyFatPercentage && (
                    <div className="bg-gradient-to-r from-orange-100 to-orange-50 dark:from-orange-900 dark:to-orange-800 p-4 rounded-lg border border-orange-200 dark:border-orange-700">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Scale className="h-5 w-5 text-orange-600" />
                          <div>
                            <div className="text-sm text-orange-700 dark:text-orange-300 font-medium">
                              Body Fat Percentage
                            </div>
                            <div className="text-xs text-orange-600 dark:text-orange-400">
                              Based on visual assessment
                            </div>
                          </div>
                        </div>
                        <div className="text-4xl font-bold text-orange-700 dark:text-orange-300">
                          {bodyFatPercentage}%
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Physical Characteristics */}
                  <div className="bg-muted p-4 rounded-lg">
                    <h4 className="font-semibold mb-4 flex items-center gap-2 text-purple-600 dark:text-purple-400">
                      <User className="h-4 w-4" />
                      Physical Characteristics
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Skin Color */}
                      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <Palette className="h-4 w-4 text-amber-600" />
                          <span className="text-xs text-muted-foreground">Skin Tone</span>
                        </div>
                        <div className="font-semibold text-lg text-amber-700 dark:text-amber-400">
                          {skinColor || 'Not detected'}
                        </div>
                      </div>

                      {/* Hair Color */}
                      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <Activity className="h-4 w-4 text-amber-600" />
                          <span className="text-xs text-muted-foreground">Hair Color</span>
                        </div>
                        <div className="font-semibold text-lg text-amber-700 dark:text-amber-400">
                          {hairColor || 'Not detected'}
                        </div>
                      </div>

                      {/* Eye Color */}
                      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <Eye className="h-4 w-4 text-amber-600" />
                          <span className="text-xs text-muted-foreground">Eye Color</span>
                        </div>
                        <div className="font-semibold text-lg text-amber-700 dark:text-amber-400">
                          {eyeColor || 'Not detected'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Scan History */}
                  {selectedBodyAnalysis && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="text-sm text-muted-foreground mb-2">
                        Latest scan from {new Date(selectedBodyAnalysis.createdAt).toLocaleString()}
                      </div>
                      <img
                        src={selectedBodyAnalysis.imageBase64}
                        alt="Last body scan"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Skin Analysis Tab */}
          <TabsContent value="skin" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Droplets className="h-5 w-5 text-pink-600" />
                  AI Skin Analysis
                </CardTitle>
                <CardDescription>
                  Upload a face/skin photo and get detailed analysis with personalized skincare tips
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleSkinImageUpload}
                    className="cursor-pointer"
                    disabled={analyzingSkin}
                  />
                </div>
                {skinImage && (
                  <div className="rounded-lg overflow-hidden">
                    <img src={skinImage} alt="Skin analysis" className="w-full h-64 object-cover" />
                  </div>
                )}
                <Button
                  onClick={analyzeSkin}
                  disabled={!skinImage || analyzingSkin}
                  className="w-full bg-pink-600 hover:bg-pink-700"
                >
                  {analyzingSkin ? 'Analyzing...' : 'Analyze Skin'}
                </Button>
              </CardContent>
            </Card>

            {/* Skin Analysis Results */}
            {selectedSkinAnalysis && (
              <Card className="border-pink-200 dark:border-pink-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smile className="h-5 w-5 text-pink-600" />
                    Analysis Results
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Skin Type and Tone */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-950 dark:to-rose-950 p-4 rounded-lg border border-pink-200 dark:border-pink-700">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="h-4 w-4 text-pink-600" />
                        <span className="text-sm font-medium text-pink-700 dark:text-pink-400">
                          Skin Type & Tone
                        </span>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-pink-600 dark:text-pink-400 mb-1">
                          {selectedSkinAnalysis.skinType || 'Normal'}
                        </div>
                        <div className="text-lg text-pink-600 dark:text-pink-500">
                          {selectedSkinAnalysis.skinTone || 'Medium'}
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950 dark:to-amber-950 p-4 rounded-lg border border-orange-200 dark:border-orange-700">
                      <div className="flex items-center gap-2 mb-2">
                        <SparklesIcon className="h-4 w-4 text-orange-600" />
                        <span className="text-sm font-medium text-orange-700 dark:text-orange-400">
                          Skin Condition
                        </span>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                          {selectedSkinAnalysis.skinCondition || 'Good'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hydration and Texture */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-700">
                      <div className="flex items-center gap-2 mb-2">
                        <Droplets className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-700 dark:text-blue-400">
                          Hydration Level
                        </span>
                      </div>
                      <div className="text-center text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {selectedSkinAnalysis.hydrationLevel || 'Normal'}
                      </div>
                    </div>

                    <div className="bg-purple-50 dark:bg-purple-950 p-4 rounded-lg border border-purple-200 dark:border-purple-700">
                      <div className="flex items-center gap-2 mb-2">
                        <Activity className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-700 dark:text-purple-400">
                          Skin Texture
                        </span>
                      </div>
                      <div className="text-center text-lg text-purple-600 dark:text-purple-400">
                        {selectedSkinAnalysis.texture || 'Normal'}
                      </div>
                    </div>
                  </div>

                  {/* Estimated Age */}
                  {selectedSkinAnalysis.estimatedAge && (
                    <div className="bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950 dark:to-violet-950 p-4 rounded-lg border border-indigo-200 dark:border-indigo-700">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-5 w-5 text-indigo-600" />
                          <div>
                            <div className="text-sm text-indigo-700 dark:text-indigo-400 font-medium">
                              Estimated Age Range
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Based on skin quality analysis
                            </div>
                          </div>
                        </div>
                        <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                          {selectedSkinAnalysis.estimatedAge || '18-25'}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Visible Concerns */}
                  {selectedSkinAnalysis.visibleConcerns && selectedSkinAnalysis.visibleConcerns.length > 0 && (
                    <div className="bg-red-50 dark:bg-red-950 p-4 rounded-lg border border-red-200 dark:border-red-700">
                      <div className="flex items-center gap-2 mb-3">
                        <Eye className="h-4 w-4 text-red-600" />
                        <span className="text-sm font-medium text-red-700 dark:text-red-400">
                          Visible Concerns
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedSkinAnalysis.visibleConcerns.map((concern: string, index: number) => (
                          <span
                            key={index}
                            className="bg-white dark:bg-gray-800 px-3 py-1 rounded-full text-sm font-medium text-red-700 dark:text-red-400 border border-red-300 dark:border-red-600"
                          >
                            {concern}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Facial Features */}
                  {selectedSkinAnalysis.facialFeatures && (
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 p-4 rounded-lg border border-emerald-200 dark:border-emerald-700">
                      <div className="flex items-center gap-2 mb-3">
                        <Sun className="h-4 w-4 text-emerald-600" />
                        <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                          Facial Features
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {selectedSkinAnalysis.facialFeatures.skinBrightness && (
                          <div className="bg-white dark:bg-gray-800 p-2 rounded text-center">
                            <div className="text-xs text-muted-foreground mb-1">Brightness</div>
                            <div className="text-sm font-semibold text-emerald-600">
                              {selectedSkinAnalysis.facialFeatures.skinBrightness}
                            </div>
                          </div>
                        )}
                        {selectedSkinAnalysis.facialFeatures.evenness && (
                          <div className="bg-white dark:bg-gray-800 p-2 rounded text-center">
                            <div className="text-xs text-muted-foreground mb-1">Evenness</div>
                            <div className="text-sm font-semibold text-emerald-600">
                              {selectedSkinAnalysis.facialFeatures.evenness}
                            </div>
                          </div>
                        )}
                        {selectedSkinAnalysis.facialFeatures.pores && (
                          <div className="bg-white dark:bg-gray-800 p-2 rounded text-center">
                            <div className="text-xs text-muted-foreground mb-1">Pores</div>
                            <div className="text-sm font-semibold text-emerald-600">
                              {selectedSkinAnalysis.facialFeatures.pores}
                            </div>
                          </div>
                        )}
                        {selectedSkinAnalysis.facialFeatures.fineLines && (
                          <div className="bg-white dark:bg-gray-800 p-2 rounded text-center">
                            <div className="text-xs text-muted-foreground mb-1">Fine Lines</div>
                            <div className="text-sm font-semibold text-emerald-600">
                              {selectedSkinAnalysis.facialFeatures.fineLines}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Personalized Tips */}
                  {selectedSkinAnalysis.personalizedTips && selectedSkinAnalysis.personalizedTips.length > 0 && (
                    <div className="bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950 p-4 rounded-lg border border-cyan-200 dark:border-cyan-700">
                      <div className="flex items-center gap-2 mb-4">
                        <SparklesIcon className="h-4 w-4 text-cyan-600" />
                        <span className="text-sm font-medium text-cyan-700 dark:text-cyan-400">
                          Personalized Skincare Tips
                        </span>
                      </div>
                      {selectedSkinAnalysis.personalizedTips.map((tip: string, index: number) => (
                        <div
                          key={index}
                          className="flex items-start gap-3 bg-white dark:bg-gray-800 p-3 rounded-lg border border-cyan-100 dark:border-cyan-800"
                        >
                          <span className="bg-cyan-600 dark:bg-cyan-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {index + 1}
                          </span>
                          <div className="text-sm text-gray-700 dark:text-gray-300">
                            {tip}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Scan History */}
                  {selectedSkinAnalysis && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="text-sm text-muted-foreground mb-2">
                        Latest scan from {new Date(selectedSkinAnalysis.createdAt).toLocaleString()}
                      </div>
                      <img
                        src={selectedSkinAnalysis.imageBase64}
                        alt="Last skin scan"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Macros Tab */}
          <TabsContent value="macros" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-emerald-600" />
                  Daily Macro Tracking
                </CardTitle>
              </CardHeader>
              <CardContent>
                {todayMacros ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-emerald-50 dark:bg-emerald-950 p-4 rounded-lg">
                        <div className="text-3xl font-bold text-emerald-600">
                          {todayMacros.calories.toFixed(0)}
                        </div>
                        <div className="text-sm text-muted-foreground">Calories</div>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                        <div className="text-3xl font-bold text-blue-600">
                          {todayMacros.carbs.toFixed(0)}g
                        </div>
                        <div className="text-sm text-muted-foreground">Carbs</div>
                      </div>
                      <div className="bg-purple-50 dark:bg-purple-950 p-4 rounded-lg">
                        <div className="text-3xl font-bold text-purple-600">
                          {todayMacros.protein.toFixed(0)}g
                        </div>
                        <div className="text-sm text-muted-foreground">Protein</div>
                      </div>
                      <div className="bg-orange-50 dark:bg-orange-950 p-4 rounded-lg">
                        <div className="text-3xl font-bold text-orange-600">
                          {todayMacros.fat.toFixed(0)}g
                        </div>
                        <div className="text-sm text-muted-foreground">Fat</div>
                      </div>
                    </div>

                    {/* Macro Progress Bars */}
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm">Calories</span>
                          <span className="text-sm text-muted-foreground">
                            {todayMacros.calories.toFixed(0)} / 2000 kcal
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min((todayMacros.calories / 2000) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm">Carbs</span>
                          <span className="text-sm text-muted-foreground">
                            {todayMacros.carbs.toFixed(0)} / 300g
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min((todayMacros.carbs / 300) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm">Protein</span>
                          <span className="text-sm text-muted-foreground">
                            {todayMacros.protein.toFixed(0)} / 150g
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-purple-600 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min((todayMacros.protein / 150) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm">Fat</span>
                          <span className="text-sm text-muted-foreground">
                            {todayMacros.fat.toFixed(0)} / 70g
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-orange-600 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min((todayMacros.fat / 70) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No macro data recorded today</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Habits Tab */}
          <TabsContent value="habits" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Dumbbell className="h-5 w-5 text-emerald-600" />
                  Habit Coaching
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Habit title"
                    value={newHabit.title}
                    onChange={(e) => setNewHabit({ ...newHabit, title: e.target.value })}
                    className="flex-1"
                  />
                  <select
                    value={newHabit.frequency}
                    onChange={(e) => setNewHabit({ ...newHabit, frequency: e.target.value })}
                    className="w-32"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                  <Button onClick={addNewHabit} size="icon" className="bg-emerald-600 hover:bg-emerald-700">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea
                  placeholder="Description (optional)"
                  value={newHabit.description}
                  onChange={(e) => setNewHabit({ ...newHabit, description: e.target.value })}
                  className="mt-2"
                  rows={2}
                />
                <Button onClick={addNewHabit} className="w-full bg-emerald-600 hover:bg-emerald-700 mt-2">
                  Add Habit
                </Button>

                {habits.length > 0 && (
                  <div className="mt-6 space-y-3">
                    {habits.map((habit) => (
                      <div
                        key={habit.id}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg border hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div
                            className="cursor-pointer"
                            onClick={() => toggleHabit(habit.id)}
                          >
                            {habit.completed ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            ) : (
                              <Circle className="h-5 w-5 text-muted-foreground" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold">{habit.title}</div>
                            {habit.description && (
                              <div className="text-sm text-muted-foreground">{habit.description}</div>
                            )}
                            <div className="text-xs text-muted-foreground">
                              {habit.frequency}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteHabit(habit.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600 hover:text-red-700" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {habits.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No habits yet. Create your first habit!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                  Progress Tracking
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleProgressPhotoUpload}
                    className="cursor-pointer"
                  />
                </div>
                <Textarea
                  placeholder="Notes (optional)"
                  value={progressNotes}
                  onChange={(e) => setProgressNotes(e.target.value)}
                  className="mt-2"
                  rows={2}
                />
                <Button
                  disabled={!progressNotes}
                  onClick={() => {}}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 mt-2"
                >
                  Add Progress Photo
                </Button>

                {progressPhotos.length > 0 && (
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {progressPhotos.map((photo) => (
                      <div
                        key={photo.id}
                        className="relative group overflow-hidden rounded-lg border border-muted"
                      >
                        <img
                          src={photo.imageBase64}
                          alt="Progress photo"
                          className="w-full h-40 object-cover"
                        />
                        {photo.notes && (
                          <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-2 text-white text-xs">
                            {photo.notes}
                          </div>
                        )}
                        {photo.weight && (
                          <div className="absolute top-2 right-2 bg-emerald-600 text-white text-xs px-2 py-1 rounded">
                            {photo.weight} kg
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {progressPhotos.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No progress photos yet. Upload your first photo!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Daily Feedback */}
            <Card className="border-emerald-200 dark:border-emerald-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SparklesIcon className="h-5 w-5 text-emerald-600" />
                  AI Daily Feedback
                </CardTitle>
                <CardDescription>
                  Get personalized insights based on your daily activities
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={generateFeedback}
                  disabled={generatingFeedback}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  {generatingFeedback ? 'Generating...' : 'Generate Daily Feedback'}
                </Button>
                {dailyFeedback && (
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="whitespace-pre-wrap">{dailyFeedback}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
