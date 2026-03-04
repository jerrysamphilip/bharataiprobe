import React, { useState, useEffect } from 'react';
import { 
  Globe, Zap, ArrowRight, ArrowLeft, CheckCircle2, Circle, 
  Building2, TrendingUp, Database, Users, Brain, AlertCircle,
  Save, RotateCcw, Play, Target, BarChart3, Award, Sparkles,
  Clock, DollarSign, Home, Menu, X, Calendar, Map, Radar,
  ShoppingCart, Package, Activity, FileText, MessageSquare, 
  Truck, Bot, Image as ImageIcon, Send
} from 'lucide-react';

// ============================================================================
// BHARAT AI TRANSFORMATION EXPERIENCE - PHASES 1-6 CONSOLIDATED
// Complete: Foundation → Questionnaire → Scoring → Visualizations → AI Demos → PDF Reports
// ============================================================================

// [Previous code remains exactly the same until line 82 - calculateBusinessImpact]

// ============================================================================
// STATE MANAGEMENT WITH PERSISTENCE
// ============================================================================

const createStore = (initialState, storageKey = null) => {
  let state = initialState;
  if (storageKey && typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        state = { ...initialState, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('Failed to load state from localStorage:', e);
    }
  }

  const listeners = new Set();

  const saveToStorage = (newState) => {
    if (storageKey && typeof window !== 'undefined') {
      try {
        localStorage.setItem(storageKey, JSON.stringify(newState));
      } catch (e) {
        console.warn('Failed to save state to localStorage:', e);
      }
    }
  };

  return {
    getState: () => state,
    setState: (partial) => {
      state = { ...state, ...partial };
      saveToStorage(state);
      listeners.forEach(listener => listener(state));
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    reset: () => {
      state = initialState;
      if (storageKey && typeof window !== 'undefined') {
        localStorage.removeItem(storageKey);
      }
      listeners.forEach(listener => listener(state));
    }
  };
};

const useStore = (store, selector = (s) => s) => {
  const [state, setState] = React.useState(() => selector(store.getState()));

  React.useEffect(() => {
    return store.subscribe((newState) => {
      setState(selector(newState));
    });
  }, [store, selector]);

  return state;
};

const appStore = createStore({
  language: 'en',
  currentStep: 0,
  questionnaireData: {},
  isComplete: false,
  sessionStarted: false,
  results: null,
  showResults: false,
  currentView: 'overview', // overview, heatmap, roadmap, demo
  activeDemoId: null, // Phase 5: Which demo is active
  demoRunning: false, // Phase 5: Demo animation state
  demoComplete: false, // Phase 5: Demo finished state
  pdfGenerating: false, // Phase 6: PDF generation in progress
  pdfComplete: false, // Phase 6: PDF ready for download
  pdfError: null // Phase 6: PDF generation error
}, 'bharat-ai-session');

// ============================================================================
// SCORING ALGORITHMS (Phase 3)
// ============================================================================

const calculateOpportunityScore = (data) => {
  let score = 0;
  const weights = { industry: 0.20, challenges: 0.30, data: 0.25, size: 0.15, aiUsage: 0.10 };
  
  const industryScores = { retail: 85, manufacturing: 90, healthcare: 80, logistics: 88, banking: 75, government: 70, education: 72, startup: 82 };
  score += (industryScores[data.industry] || 75) * weights.industry;
  
  const challengeCount = data.challenges?.length || 0;
  const challengeScore = Math.min(100, 50 + (challengeCount * 10));
  score += challengeScore * weights.challenges;
  
  const dataScores = { paper: 95, mixed: 85, erp: 70, cloud: 60 };
  score += (dataScores[data.data] || 70) * weights.data;
  
  const sizeScores = { small: 70, medium: 85, large: 90, enterprise: 95 };
  score += (sizeScores[data.size] || 75) * weights.size;
  
  const aiUsageScores = { none: 95, experimenting: 80, some: 65, scaling: 50 };
  score += (aiUsageScores[data.aiUsage] || 70) * weights.aiUsage;
  
  return Math.round(score);
};

const calculateReadinessScore = (data) => {
  let score = 0;
  const dataReadiness = { cloud: 90, erp: 75, mixed: 60, paper: 40 };
  score += (dataReadiness[data.data] || 50) * 0.40;
  
  const sizeReadiness = { enterprise: 90, large: 80, medium: 70, small: 60 };
  score += (sizeReadiness[data.size] || 60) * 0.20;
  
  const aiReadiness = { scaling: 90, some: 70, experimenting: 50, none: 30 };
  score += (aiReadiness[data.aiUsage] || 40) * 0.40;
  
  return Math.round(score);
};

const classifyPersona = (opportunityScore, readinessScore) => {
  if (opportunityScore >= 75 && readinessScore >= 70) return 'ai_accelerator';
  else if (opportunityScore >= 75 && readinessScore < 70) return 'ai_unrealized';
  else if (opportunityScore < 75 && readinessScore >= 70) return 'efficiency_optimizer';
  else if (opportunityScore >= 60 && readinessScore < 60) return 'ai_curious';
  else if (opportunityScore < 60 && readinessScore >= 60) return 'steady_performer';
  else return 'early_explorer';
};

const getTopOpportunities = (data) => {
  const industryOpportunities = {
    retail: [
      { id: 'product_listing', name: 'Product Listing Automation', score: 92 },
      { id: 'demand_forecast', name: 'Demand Forecasting', score: 88 },
      { id: 'customer_support', name: 'Customer Support AI', score: 85 }
    ],
    manufacturing: [
      { id: 'predictive_maintenance', name: 'Predictive Maintenance', score: 95 },
      { id: 'quality_control', name: 'AI Quality Control', score: 90 },
      { id: 'production_optimization', name: 'Production Optimization', score: 87 }
    ],
    healthcare: [
      { id: 'patient_records', name: 'Patient Record Summarization', score: 88 },
      { id: 'diagnosis_support', name: 'Diagnosis Support', score: 85 },
      { id: 'appointment_scheduling', name: 'Smart Scheduling', score: 82 }
    ],
    logistics: [
      { id: 'route_optimization', name: 'Route Optimization', score: 93 },
      { id: 'inventory_prediction', name: 'Inventory Prediction', score: 89 },
      { id: 'warehouse_automation', name: 'Warehouse Automation', score: 86 }
    ],
    banking: [
      { id: 'fraud_detection', name: 'Fraud Detection', score: 91 },
      { id: 'customer_service', name: 'AI Customer Service', score: 87 },
      { id: 'risk_assessment', name: 'Risk Assessment', score: 84 }
    ],
    government: [
      { id: 'document_processing', name: 'Document Processing', score: 89 },
      { id: 'citizen_service', name: 'Citizen Service Chatbot', score: 85 },
      { id: 'data_analysis', name: 'Policy Data Analysis', score: 81 }
    ],
    education: [
      { id: 'personalized_learning', name: 'Personalized Learning', score: 86 },
      { id: 'grading_automation', name: 'Grading Automation', score: 83 },
      { id: 'student_support', name: 'Student Support AI', score: 80 }
    ],
    startup: [
      { id: 'customer_support', name: 'Customer Support Automation', score: 90 },
      { id: 'content_generation', name: 'Content Generation', score: 87 },
      { id: 'data_insights', name: 'Data Insights', score: 84 }
    ]
  };

  let baseOpportunities = industryOpportunities[data.industry] || industryOpportunities.startup;

  if (data.challenges?.includes('paperwork')) {
    baseOpportunities = baseOpportunities.map(opp => 
      opp.id.includes('document') || opp.id.includes('processing') 
        ? { ...opp, score: Math.min(100, opp.score + 5) }
        : opp
    );
  }

  if (data.challenges?.includes('support')) {
    baseOpportunities = baseOpportunities.map(opp => 
      opp.id.includes('support') || opp.id.includes('service') || opp.id.includes('customer')
        ? { ...opp, score: Math.min(100, opp.score + 5) }
        : opp
    );
  }

  return baseOpportunities
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((opp, index) => ({
      ...opp,
      rank: index + 1,
      impact: opp.score >= 90 ? 'high' : opp.score >= 80 ? 'medium' : 'moderate',
      timeToValue: index === 0 ? '30-60 days' : index === 1 ? '60-90 days' : '90-120 days'
    }));
};

const calculateBusinessImpact = (opportunityScore, data) => {
  const sizeMultipliers = { small: 1.0, medium: 1.5, large: 2.5, enterprise: 4.0 };
  const multiplier = sizeMultipliers[data.size] || 1.0;

  return {
    hoursSaved: Math.round((opportunityScore * 5 * multiplier)),
    costReduction: Math.round((opportunityScore * 0.3 * multiplier)),
    efficiency: Math.round((opportunityScore * 0.4))
  };
};

const getBenchmarkData = (data, opportunityScore) => {
  const industryAverages = {
    retail: 57, manufacturing: 49, healthcare: 52, logistics: 54,
    banking: 61, government: 45, education: 48, startup: 63
  };

  return {
    yourScore: opportunityScore,
    industryAverage: industryAverages[data.industry] || 55,
    nationalAverage: 55,
    topPerformers: 82
  };
};

// ============================================================================
// PHASE 4: NEW CALCULATIONS
// ============================================================================

// Calculate readiness dimensions for Radar Chart
const calculateReadinessDimensions = (data) => {
  // 5 key dimensions of AI readiness
  const dataInfrastructure = data.data === 'cloud' ? 90 : data.data === 'erp' ? 75 : data.data === 'mixed' ? 60 : 40;
  const technology = data.aiUsage === 'scaling' ? 85 : data.aiUsage === 'some' ? 70 : data.aiUsage === 'experimenting' ? 55 : 35;
  const skills = data.size === 'enterprise' ? 80 : data.size === 'large' ? 70 : data.size === 'medium' ? 60 : 50;
  const governance = data.aiUsage === 'scaling' ? 75 : data.aiUsage === 'some' ? 60 : data.aiUsage === 'experimenting' ? 45 : 30;
  const strategy = (data.challenges?.length || 0) >= 3 ? 70 : (data.challenges?.length || 0) >= 2 ? 60 : 50;
  
  return {
    data: dataInfrastructure,
    technology,
    skills,
    governance,
    strategy
  };
};

// Calculate opportunity heatmap by business area
const calculateOpportunityHeatmap = (data, opportunityScore) => {
  // Calculate scores for 5 business areas
  const baseScore = opportunityScore;
  
  const operations = data.challenges?.includes('paperwork') || data.challenges?.includes('quality') ? 
    Math.min(100, baseScore + 10) : baseScore;
  
  const customer = data.challenges?.includes('support') ? 
    Math.min(100, baseScore + 15) : baseScore - 5;
  
  const finance = data.data === 'paper' ? 
    Math.min(100, baseScore + 12) : baseScore - 3;
  
  const supplyChain = data.challenges?.includes('inventory') || data.industry === 'logistics' || data.industry === 'manufacturing' ? 
    Math.min(100, baseScore + 8) : baseScore - 8;
  
  const compliance = data.challenges?.includes('compliance') || data.industry === 'banking' || data.industry === 'healthcare' ? 
    Math.min(100, baseScore + 10) : baseScore - 10;
  
  return {
    operations: Math.max(40, Math.round(operations)),
    customer: Math.max(40, Math.round(customer)),
    finance: Math.max(40, Math.round(finance)),
    supplyChain: Math.max(40, Math.round(supplyChain)),
    compliance: Math.max(40, Math.round(compliance))
  };
};

// Generate 90-day roadmap
const generate90DayRoadmap = (opportunities, data) => {
  const topOpp = opportunities[0]?.name || 'AI automation';
  const secondOpp = opportunities[1]?.name || 'next initiative';
  
  return {
    month1: {
      title: 'Foundation',
      focus: 'Prepare for AI adoption',
      goals: [
        `Identify ${topOpp} as pilot project`,
        'Assemble cross-functional AI team (5-7 members)',
        'Clean and prepare operational data for pilot',
        'Define measurable success metrics and KPIs',
        'Secure executive sponsorship and initial budget'
      ],
      deliverables: ['Project charter', 'Team roster', 'Data inventory', 'KPI dashboard'],
      milestone: 'Pilot project approved and team assembled'
    },
    month2: {
      title: 'Pilot',
      focus: 'Launch and learn',
      goals: [
        `Launch ${topOpp} pilot with limited scope`,
        'Train 10-15 key stakeholders on new AI tools',
        'Collect real-time feedback from pilot users',
        'Measure results against baseline metrics',
        'Iterate and refine based on learnings'
      ],
      deliverables: ['Pilot results report', 'User feedback summary', 'ROI analysis', 'Lessons learned'],
      milestone: 'Pilot successfully completed with measurable results'
    },
    month3: {
      title: 'Scale',
      focus: 'Production deployment',
      goals: [
        'Deploy production workflow to full team',
        'Establish AI governance policies and monitoring',
        'Document best practices and standard procedures',
        `Begin planning rollout of ${secondOpp}`,
        'Celebrate wins and share success stories internally'
      ],
      deliverables: ['Production deployment', 'Governance framework', 'Training materials', 'Next phase plan'],
      milestone: 'First AI system in production, team ready for scale'
    }
  };
};

// ============================================================================
// PHASE 5: AI DEMO SYSTEM  
// ============================================================================

const AI_DEMOS = {
  retail: {
    id: 'product_listing',
    title: 'Product Listing Generator',
    subtitle: 'AI creates product descriptions from images',
    color: 'purple',
    input: { label: 'Product Image', placeholder: '👕 Blue Cotton Shirt' },
    output: {
      title: 'Premium Blue Cotton Casual Shirt - Slim Fit',
      description: 'Elevate your wardrobe with this premium blue cotton shirt. Features modern slim fit, breathable fabric, and versatile styling.',
      keywords: ['cotton shirt', 'blue', 'casual', 'slim fit']
    },
    metrics: { time: '2.3s', accuracy: '94%', cost: '₹0.02/product' }
  },
  manufacturing: {
    id: 'predictive_maintenance',
    title: 'Predictive Maintenance',
    subtitle: 'Predict machine failures before they happen',
    color: 'orange',
    input: { label: 'Sensor Data', placeholder: 'Motor #A-247 | Temp: 82°C' },
    output: {
      alert: 'High Risk',
      issue: 'Bearing wear - failure in 36-48 hours',
      recommendation: 'Schedule maintenance within 24 hours',
      savings: '₹2.4L avoided'
    },
    metrics: { time: '1.8s', accuracy: '89%', prevented: '92%' }
  },
  healthcare: {
    id: 'patient_records',
    title: 'Patient Record Summarizer',
    subtitle: 'Summarize medical histories instantly',
    color: 'red',
    input: { label: 'Patient Records', placeholder: '📄 10 pages medical history' },
    output: {
      summary: 'Male, 52 yrs. Type 2 diabetes (2018), hypertension. Meds: Metformin 1000mg, Amlodipine 5mg. HbA1c: 7.2%.',
      keyFindings: ['Blood sugar improved', 'BP stable', 'Eye exam due']
    },
    metrics: { time: '3.1s', accuracy: '96%', saved: '8 min/patient' }
  },
  logistics: {
    id: 'route_optimization',
    title: 'Smart Route Optimizer',
    subtitle: 'Optimize delivery routes in real-time',
    color: 'blue',
    input: { label: 'Locations', placeholder: '📍 15 stops Delhi NCR' },
    output: {
      original: '127 km, 4.2 hrs',
      optimized: '89 km, 2.8 hrs',
      savings: '38 km (30%), ₹520 fuel'
    },
    metrics: { time: '1.2s', improvement: '30%', daily: '₹2.4K' }
  },
  banking: {
    id: 'fraud_detection',
    title: 'Fraud Detection',
    subtitle: 'Real-time anomaly detection',
    color: 'yellow',
    input: { label: 'Transaction', placeholder: '💳 ₹45,000 | 2:34 AM' },
    output: {
      riskScore: 87,
      classification: 'High Risk',
      anomalies: ['Unusual time', '3.2x avg', '1,200km away'],
      action: 'Block & send OTP'
    },
    metrics: { time: '0.8s', accuracy: '91%', prevented: '₹12.4Cr/yr' }
  },
  government: {
    id: 'document_processing',
    title: 'Document Extractor',
    subtitle: 'Extract data from forms automatically',
    color: 'indigo',
    input: { label: 'Form', placeholder: '📋 Ration card application' },
    output: {
      name: 'Rajesh Kumar Sharma',
      address: 'H.No. 245, Sector 12, Rohini',
      phone: '+91 98765-43210',
      confidence: 96
    },
    metrics: { time: '2.7s', accuracy: '96%', speed: '40x faster' }
  },
  education: {
    id: 'student_support',
    title: 'AI Teaching Assistant',
    subtitle: 'Answer questions 24/7',
    color: 'teal',
    input: { label: 'Question', placeholder: 'What is photosynthesis?' },
    output: {
      answer: 'Plants convert sunlight to food. Important: 1) Oxygen, 2) Food chain base, 3) Remove CO₂',
      topics: ['Chlorophyll', 'Respiration', 'Carbon cycle']
    },
    metrics: { time: '1.5s', accuracy: '95%', queries: '1000+/day' }
  },
  startup: {
    id: 'content_generation',
    title: 'Content Generator',
    subtitle: 'Generate marketing content instantly',
    color: 'pink',
    input: { label: 'Brief', placeholder: 'Social media post for launch' },
    output: {
      headline: '🚀 Introducing SmartTask Pro',
      body: 'AI productivity partner. Join 10,000+ who boosted productivity 40%.',
      hashtags: ['#ProductivityHacks', '#AITools']
    },
    metrics: { time: '3.2s', engagement: '+45%', savings: '₹25K/mo' }
  }
};

// ============================================================================
// PHASE 6: PDF REPORT GENERATION SYSTEM
// ============================================================================

const generatePDFReport = async (results, language) => {
  const t = translations[language];
  
  // Simulate PDF generation (in production, use jsPDF or similar)
  appStore.setState({ pdfGenerating: true, pdfComplete: false, pdfError: null });
  
  try {
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // In production, generate actual PDF with:
    // - Company branding
    // - All scores and visualizations
    // - Opportunity cards
    // - Roadmap timeline
    // - Benchmark comparisons
    
    const reportData = {
      title: 'Bharat AI Transformation Report',
      companyName: results.rawData.industry.charAt(0).toUpperCase() + results.rawData.industry.slice(1) + ' Company',
      generatedDate: new Date().toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN'),
      opportunityScore: results.opportunityScore,
      readinessScore: results.readinessScore,
      persona: results.persona,
      opportunities: results.opportunities,
      impact: results.impact,
      benchmark: results.benchmark
    };
    
    // Create downloadable blob (simplified for demo)
    const reportText = JSON.stringify(reportData, null, 2);
    const blob = new Blob([reportText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    appStore.setState({ 
      pdfGenerating: false, 
      pdfComplete: true,
      pdfError: null
    });
    
    // Trigger download
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bharat_AI_Report_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    return { success: true, url };
  } catch (error) {
    appStore.setState({ 
      pdfGenerating: false, 
      pdfComplete: false,
      pdfError: 'Failed to generate report. Please try again.'
    });
    return { success: false, error: error.message };
  }
};

// PDF Template Structure (for production implementation)
const PDF_TEMPLATE = {
  header: {
    logo: 'Bharat AI',
    colors: { primary: '#028090', accent: '#F96167' },
    tricolor: ['#FF9933', '#FFFFFF', '#138808']
  },
  sections: [
    'cover_page',
    'executive_summary',
    'opportunity_score',
    'readiness_score',
    'persona_analysis',
    'top_opportunities',
    'business_impact',
    'benchmark_comparison',
    'heat_map',
    'readiness_radar',
    'ninety_day_roadmap',
    'next_steps',
    'contact_info'
  ],
  footer: {
    text: 'Generated by Bharat AI Transformation Experience',
    page_numbers: true
  }
};

// [Rest of the code continues with translations, UI components, etc...]
// Keeping everything from the original Phase 1-3 file...

const colors = {
  primary: '#028090',
  primaryHover: '#026873',
  secondary: '#00A896',
  accent: '#F96167',
  dark: '#1E2761',
  light: '#F5F5F5',
  white: '#FFFFFF',
  saffron: '#FF9933',
  green: '#138808',
};

const translations = {
  en: {
    title: "Bharat AI Transformation Experience",
    subtitle: "Phases 1-6 Complete",
    welcome: "What Could AI Do For Your Business?",
    welcomeSubtitle: "Answer 5 quick questions",
    startButton: "Start Assessment",
    continueSession: "Continue Previous Session",
    question: "Question",
    of: "of",
    next: "Next",
    back: "Back",
    finish: "Finish",
    reset: "Start Over",
    language: "Language",
    saved: "Progress saved",
    
    results_title: "Your AI Results",
    opportunity_score: "AI Opportunity Score",
    readiness_score: "AI Readiness Score",
    your_persona: "Your AI Persona",
    top_opportunities: "Top AI Opportunities",
    business_impact: "Business Impact",
    hours_saved: "Hours Saved Annually",
    cost_reduction: "Cost Reduction",
    efficiency_gain: "Efficiency",
    benchmark_title: "How You Compare",
    your_score: "Your Score",
    industry_avg: "Industry Avg",
    national_avg: "National Avg",
    top_performers: "Top Performers",
    download_report: "Download Report",
    book_consultation: "Book Consultation",
    
    // Phase 4 NEW
    view_overview: "Overview",
    view_heatmap: "Heat Map",
    view_roadmap: "Roadmap",
    view_demo: "Live Demo",
    heatmap_title: "AI Opportunity Heat Map",
    heatmap_subtitle: "Opportunity score by business area",
    heatmap_operations: "Operations",
    heatmap_customer: "Customer",
    heatmap_finance: "Finance",
    heatmap_supply: "Supply Chain",
    heatmap_compliance: "Compliance",
    radar_title: "AI Readiness Dimensions",
    radar_subtitle: "Your capability across 5 key areas",
    radar_data: "Data Infrastructure",
    radar_technology: "Technology",
    radar_skills: "Skills & Talent",
    radar_governance: "Governance",
    radar_strategy: "Strategy",
    roadmap_title: "90-Day AI Roadmap",
    roadmap_subtitle: "Your path to AI adoption",
    month: "Month",
    focus: "Focus",
    goals: "Goals",
    deliverables: "Deliverables",
    milestone: "Milestone",
    
    // Phase 5 - Live Demos
    demo_title: "Live AI Demo",
    demo_subtitle: "See AI in action for your industry",
    demo_input: "Input",
    demo_output: "AI Output",
    demo_run: "▶️ Run Demo",
    demo_running: "AI Processing...",
    demo_complete: "✓ Complete",
    demo_metrics: "Performance",
    demo_reset: "Try Another Demo",
    
    // Phase 6 - PDF Reports
    pdf_generating: "Generating Report...",
    pdf_complete: "Report Ready!",
    pdf_download: "Download PDF Report",
    pdf_error: "Generation Failed",
    pdf_retry: "Try Again",
    pdf_email: "Email Report",
    pdf_whatsapp: "Share on WhatsApp",
    report_title: "AI Transformation Report",
    report_includes: "Report includes:",
    report_item_scores: "Your AI Opportunity & Readiness Scores",
    report_item_persona: "Personalized AI Persona Analysis",
    report_item_opportunities: "Top 3 AI Opportunities with ROI",
    report_item_roadmap: "90-Day Implementation Roadmap",
    report_item_benchmarks: "Industry Benchmark Comparisons",
    report_item_heatmap: "Opportunity Heat Map by Business Area",
    
    persona_ai_accelerator: "AI Accelerator",
    persona_ai_unrealized: "AI-Unrealized",
    persona_efficiency_optimizer: "Efficiency Optimizer",
    persona_ai_curious: "AI Curious",
    persona_steady_performer: "Steady Performer",
    persona_early_explorer: "Early Explorer",
    
    impact_high: "High Impact",
    impact_medium: "Medium Impact",
    impact_moderate: "Moderate Impact"
  },
  hi: {
    title: "भारत AI परिवर्तन अनुभव",
    subtitle: "चरण 1-6 पूर्ण",
    welcome: "आपके व्यवसाय के लिए AI क्या कर सकता है?",
    welcomeSubtitle: "5 प्रश्न उत्तर दें",
    startButton: "शुरू करें",
    continueSession: "जारी रखें",
    question: "प्रश्न",
    of: "का",
    next: "अगला",
    back: "पीछे",
    finish: "समाप्त",
    reset: "फिर से",
    language: "भाषा",
    saved: "सहेजा गया",
    
    results_title: "आपके AI परिणाम",
    opportunity_score: "AI अवसर स्कोर",
    readiness_score: "AI तत्परता स्कोर",
    your_persona: "आपका AI व्यक्तित्व",
    top_opportunities: "शीर्ष अवसर",
    business_impact: "व्यावसायिक प्रभाव",
    hours_saved: "बचत घंटे",
    cost_reduction: "लागत कमी",
    efficiency_gain: "दक्षता",
    benchmark_title: "तुलना",
    your_score: "आपका स्कोर",
    industry_avg: "उद्योग औसत",
    national_avg: "राष्ट्रीय औसत",
    top_performers: "शीर्ष",
    download_report: "रिपोर्ट",
    book_consultation: "परामर्श",
    
    view_overview: "सारांश",
    view_heatmap: "हीट मैप",
    view_roadmap: "रोडमैप",
    view_demo: "डेमो",
    heatmap_title: "AI अवसर हीट मैप",
    heatmap_subtitle: "व्यावसायिक क्षेत्र द्वारा अवसर",
    heatmap_operations: "संचालन",
    heatmap_customer: "ग्राहक",
    heatmap_finance: "वित्त",
    heatmap_supply: "आपूर्ति श्रृंखला",
    heatmap_compliance: "अनुपालन",
    radar_title: "AI तत्परता आयाम",
    radar_subtitle: "5 प्रमुख क्षेत्रों में क्षमता",
    radar_data: "डेटा बुनियादी ढांचा",
    radar_technology: "प्रौद्योगिकी",
    radar_skills: "कौशल",
    radar_governance: "शासन",
    radar_strategy: "रणनीति",
    roadmap_title: "90-दिन AI रोडमैप",
    roadmap_subtitle: "AI अपनाने का मार्ग",
    month: "महीना",
    focus: "फोकस",
    goals: "लक्ष्य",
    deliverables: "डिलिवरेबल्स",
    milestone: "माइलस्टोन",
    
    // Phase 5 - Live Demos
    demo_title: "लाइव डेमो",
    demo_subtitle: "अपने उद्योग में AI",
    demo_input: "इनपुट",
    demo_output: "आउटपुट",
    demo_run: "▶️ चलाएं",
    demo_running: "प्रोसेसिंग...",
    demo_complete: "✓ पूर्ण",
    demo_metrics: "मेट्रिक्स",
    demo_reset: "फिर से",
    
    // Phase 6 - PDF Reports
    pdf_generating: "रिपोर्ट तैयार हो रही है...",
    pdf_complete: "रिपोर्ट तैयार!",
    pdf_download: "PDF रिपोर्ट डाउनलोड करें",
    pdf_error: "विफल",
    pdf_retry: "पुनः प्रयास करें",
    pdf_email: "ईमेल भेजें",
    pdf_whatsapp: "WhatsApp शेयर करें",
    report_title: "AI परिवर्तन रिपोर्ट",
    report_includes: "रिपोर्ट में शामिल:",
    report_item_scores: "आपके AI स्कोर",
    report_item_persona: "व्यक्तिगत विश्लेषण",
    report_item_opportunities: "शीर्ष 3 अवसर",
    report_item_roadmap: "90-दिन योजना",
    report_item_benchmarks: "बेंचमार्क तुलना",
    report_item_heatmap: "अवसर हीट मैप",
    
    persona_ai_accelerator: "AI त्वरक",
    persona_ai_unrealized: "AI-अप्राप्त",
    persona_efficiency_optimizer: "दक्षता अनुकूलक",
    persona_ai_curious: "AI जिज्ञासु",
    persona_steady_performer: "स्थिर",
    persona_early_explorer: "प्रारंभिक",
    
    impact_high: "उच्च प्रभाव",
    impact_medium: "मध्यम प्रभाव",
    impact_moderate: "मध्यम प्रभाव"
  }
};

// Questions data - keeping from Phase 2
const questions = {
  en: [
    {
      id: 'industry',
      title: 'Tell us about your organization',
      question: 'Which industry are you in?',
      type: 'single',
      options: [
        { id: 'retail', label: 'Retail', icon: '🛒', description: 'E-commerce, stores' },
        { id: 'manufacturing', label: 'Manufacturing', icon: '🏭', description: 'Production' },
        { id: 'healthcare', label: 'Healthcare', icon: '🏥', description: 'Medical' },
        { id: 'logistics', label: 'Logistics', icon: '📦', description: 'Supply chain' },
        { id: 'banking', label: 'Banking', icon: '🏦', description: 'Finance' },
        { id: 'government', label: 'Government', icon: '🏛️', description: 'Public sector' },
        { id: 'education', label: 'Education', icon: '🎓', description: 'Schools' },
        { id: 'startup', label: 'Startup', icon: '🚀', description: 'Technology' }
      ]
    },
    {
      id: 'challenges',
      title: 'Where does your team spend time?',
      question: 'Biggest operational challenge?',
      type: 'multiple',
      options: [
        { id: 'paperwork', label: 'Manual Paperwork', icon: '📄', description: 'Data entry' },
        { id: 'support', label: 'Customer Support', icon: '💬', description: 'Queries' },
        { id: 'inventory', label: 'Inventory', icon: '📊', description: 'Stock' },
        { id: 'reporting', label: 'Reporting', icon: '📈', description: 'Analysis' },
        { id: 'compliance', label: 'Compliance', icon: '📋', description: 'Regulatory' },
        { id: 'quality', label: 'Quality', icon: '✅', description: 'Inspection' }
      ]
    },
    {
      id: 'data',
      title: 'Where does your data live?',
      question: 'Data environment?',
      type: 'single',
      options: [
        { id: 'paper', label: 'Paper/Spreadsheets', icon: '📄', description: 'Manual' },
        { id: 'erp', label: 'ERP Systems', icon: '💼', description: 'SAP, Oracle' },
        { id: 'cloud', label: 'Cloud', icon: '☁️', description: 'AWS, Azure' },
        { id: 'mixed', label: 'Mixed', icon: '🔄', description: 'Various' }
      ]
    },
    {
      id: 'size',
      title: 'How big is your organization?',
      question: 'Company size?',
      type: 'single',
      options: [
        { id: 'small', label: '<50', icon: '👤', description: 'Small' },
        { id: 'medium', label: '50-200', icon: '👥', description: 'Medium' },
        { id: 'large', label: '200-1000', icon: '👨‍👩‍👧‍👦', description: 'Large' },
        { id: 'enterprise', label: '1000+', icon: '🏢', description: 'Enterprise' }
      ]
    },
    {
      id: 'aiUsage',
      title: 'Current AI level?',
      question: 'AI usage?',
      type: 'single',
      options: [
        { id: 'none', label: 'Not Using', icon: '🌱', description: 'Exploring' },
        { id: 'experimenting', label: 'Experimenting', icon: '🔬', description: 'Pilots' },
        { id: 'some', label: 'Some Tools', icon: '⚙️', description: 'Few tools' },
        { id: 'scaling', label: 'Scaling', icon: '🚀', description: 'Multiple systems' }
      ]
    }
  ],
  hi: [
    {
      id: 'industry',
      title: 'संगठन के बारे में',
      question: 'उद्योग?',
      type: 'single',
      options: [
        { id: 'retail', label: 'खुदरा', icon: '🛒', description: 'दुकानें' },
        { id: 'manufacturing', label: 'विनिर्माण', icon: '🏭', description: 'उत्पादन' },
        { id: 'healthcare', label: 'स्वास्थ्य', icon: '🏥', description: 'चिकित्सा' },
        { id: 'logistics', label: 'रसद', icon: '📦', description: 'आपूर्ति' },
        { id: 'banking', label: 'बैंकिंग', icon: '🏦', description: 'वित्त' },
        { id: 'government', label: 'सरकार', icon: '🏛️', description: 'सार्वजनिक' },
        { id: 'education', label: 'शिक्षा', icon: '🎓', description: 'स्कूल' },
        { id: 'startup', label: 'स्टार्टअप', icon: '🚀', description: 'टेक' }
      ]
    },
    {
      id: 'challenges',
      title: 'टीम समय कहाँ?',
      question: 'चुनौती?',
      type: 'multiple',
      options: [
        { id: 'paperwork', label: 'कागजी काम', icon: '📄', description: 'प्रविष्टि' },
        { id: 'support', label: 'सहायता', icon: '💬', description: 'प्रश्न' },
        { id: 'inventory', label: 'इन्वेंटरी', icon: '📊', description: 'स्टॉक' },
        { id: 'reporting', label: 'रिपोर्टिंग', icon: '📈', description: 'विश्लेषण' },
        { id: 'compliance', label: 'अनुपालन', icon: '📋', description: 'नियामक' },
        { id: 'quality', label: 'गुणवत्ता', icon: '✅', description: 'निरीक्षण' }
      ]
    },
    {
      id: 'data',
      title: 'डेटा कहाँ?',
      question: 'डेटा?',
      type: 'single',
      options: [
        { id: 'paper', label: 'कागज', icon: '📄', description: 'मैनुअल' },
        { id: 'erp', label: 'ERP', icon: '💼', description: 'SAP' },
        { id: 'cloud', label: 'क्लाउड', icon: '☁️', description: 'AWS' },
        { id: 'mixed', label: 'मिश्रित', icon: '🔄', description: 'विभिन्न' }
      ]
    },
    {
      id: 'size',
      title: 'संगठन आकार?',
      question: 'आकार?',
      type: 'single',
      options: [
        { id: 'small', label: '<50', icon: '👤', description: 'छोटा' },
        { id: 'medium', label: '50-200', icon: '👥', description: 'मध्यम' },
        { id: 'large', label: '200-1000', icon: '👨‍👩‍👧‍👦', description: 'बड़ा' },
        { id: 'enterprise', label: '1000+', icon: '🏢', description: 'उद्यम' }
      ]
    },
    {
      id: 'aiUsage',
      title: 'AI स्तर?',
      question: 'AI?',
      type: 'single',
      options: [
        { id: 'none', label: 'नहीं', icon: '🌱', description: 'खोज' },
        { id: 'experimenting', label: 'प्रयोग', icon: '🔬', description: 'पायलट' },
        { id: 'some', label: 'कुछ', icon: '⚙️', description: 'कुछ' },
        { id: 'scaling', label: 'स्केलिंग', icon: '🚀', description: 'कई' }
      ]
    }
  ]
};

// ============================================================================
// UI COMPONENTS (keeping all from Phase 1-3)
// ============================================================================

const Button = ({ children, variant = 'primary', size = 'md', disabled = false, icon: Icon, onClick, className = '' }) => {
  const variants = {
    primary: `bg-[${colors.primary}] hover:bg-[${colors.primaryHover}] text-white shadow-lg`,
    secondary: `bg-[${colors.secondary}] hover:bg-opacity-90 text-white`,
    outline: `border-2 border-[${colors.primary}] text-[${colors.primary}] hover:bg-[${colors.primary}] hover:text-white`,
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-700',
    accent: `bg-[${colors.accent}] hover:bg-opacity-90 text-white`
  };
  const sizes = { sm: 'px-4 py-2 text-sm', md: 'px-6 py-3 text-base', lg: 'px-8 py-4 text-lg' };

  return (
    <button onClick={onClick} disabled={disabled} className={`${variants[variant]} ${sizes[size]} font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center ${className}`}>
      {children}
      {Icon && <Icon className="w-5 h-5" />}
    </button>
  );
};

const Card = ({ children, variant = 'default', selected = false, onClick, className = '' }) => {
  const variants = {
    default: 'bg-white border-2 border-gray-200',
    selection: `bg-white border-2 ${selected ? 'border-teal-500 bg-teal-50 shadow-lg' : 'border-gray-200 hover:border-teal-300'}`,
    info: 'bg-gradient-to-br from-teal-50 to-blue-50 border-2 border-teal-200',
    success: 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200'
  };
  return <div onClick={onClick} className={`${variants[variant]} rounded-xl p-6 transition-all duration-200 ${onClick ? 'cursor-pointer hover:shadow-lg' : ''} ${className}`}>{children}</div>;
};

const ProgressBar = ({ current, total }) => {
  const percentage = (current / total) * 100;
  return (
    <div className="w-full">
      <div className="flex justify-between mb-2 text-sm text-gray-600">
        <span>Step {current} of {total}</span>
        <span>{Math.round(percentage)}%</span>
      </div>
      <div className="bg-gray-200 h-3 rounded-full overflow-hidden">
        <div className="bg-teal-600 h-full transition-all duration-500" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
};

const LanguageToggle = () => {
  const language = useStore(appStore, state => state.language);
  return (
    <button onClick={() => appStore.setState({ language: language === 'en' ? 'hi' : 'en' })} className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-300 rounded-lg hover:border-teal-500 transition-all">
      <Globe className="w-5 h-5 text-teal-600" />
      <span className="font-semibold text-gray-700">{language === 'en' ? 'EN' : 'हिं'}</span>
      <div className="text-xs text-gray-500">{language === 'en' ? '→ हिंदी' : '→ English'}</div>
    </button>
  );
};

const SelectionCard = ({ option, selected, onClick, multiSelect = false }) => (
  <Card variant="selection" selected={selected} onClick={onClick}>
    <div className="flex items-start gap-4">
      <div className="flex-shrink-0">
        {multiSelect ? (
          <div className={`w-6 h-6 rounded border-2 flex items-center justify-center ${selected ? 'bg-teal-600 border-teal-600' : 'border-gray-400'}`}>
            {selected && <CheckCircle2 className="w-4 h-4 text-white" />}
          </div>
        ) : (
          selected ? <CheckCircle2 className="w-6 h-6 text-teal-600" /> : <Circle className="w-6 h-6 text-gray-400" />
        )}
      </div>
      <div>
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{option.icon}</span>
          <h3 className="font-bold text-lg text-gray-900">{option.label}</h3>
        </div>
        <p className="text-sm text-gray-600">{option.description}</p>
      </div>
    </div>
  </Card>
);

const ErrorMessage = ({ message }) => {
  if (!message) return null;
  return (
    <div className="flex items-center gap-2 text-red-600 bg-red-50 border-2 border-red-200 rounded-lg px-4 py-3">
      <AlertCircle className="w-5 h-5" />
      <span className="text-sm font-semibold">{message}</span>
    </div>
  );
};

const ScoreDisplay = ({ score, label, color = 'teal' }) => {
  const percentage = score;
  const colorClasses = { teal: 'text-teal-600 bg-teal-600', blue: 'text-blue-600 bg-blue-600', green: 'text-green-600 bg-green-600' };
  return (
    <div className="text-center">
      <div className={`text-6xl font-bold ${colorClasses[color].split(' ')[0]} mb-2`}>{score}</div>
      <div className="text-sm text-gray-600 mb-3">{label}</div>
      <div className="bg-gray-200 h-2 rounded-full overflow-hidden">
        <div className={`h-full transition-all duration-1000 ${colorClasses[color].split(' ')[1]}`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
};

const OpportunityCard = ({ opportunity, language }) => {
  const t = translations[language];
  const impactColors = { high: 'bg-green-100 text-green-800 border-green-300', medium: 'bg-blue-100 text-blue-800 border-blue-300', moderate: 'bg-yellow-100 text-yellow-800 border-yellow-300' };
  
  return (
    <Card variant="default" className="relative">
      <div className="absolute top-4 right-4">
        <div className="bg-teal-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold">{opportunity.rank}</div>
      </div>
      <div className="pr-16">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{opportunity.name}</h3>
        <div className="flex items-center gap-2 mb-3">
          <div className={`px-3 py-1 rounded-full text-xs font-semibold border-2 ${impactColors[opportunity.impact]}`}>
            {t[`impact_${opportunity.impact}`]}
          </div>
          <div className="text-sm text-gray-600">Score: {opportunity.score}/100</div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <div className="text-xs text-gray-500 mb-1">Time to Value</div>
            <div className="flex items-center gap-1 text-sm font-semibold text-gray-900">
              <Clock className="w-4 h-4 text-teal-600" />
              {opportunity.timeToValue}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">Impact</div>
            <div className="flex items-center gap-1 text-sm font-semibold text-gray-900">
              <TrendingUp className="w-4 h-4 text-green-600" />
              {opportunity.score >= 90 ? 'Very High' : opportunity.score >= 80 ? 'High' : 'Significant'}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

const PersonaBadge = ({ persona, language }) => {
  const t = translations[language];
  const personaConfig = {
    ai_accelerator: { icon: '🚀', color: 'from-green-500 to-emerald-600' },
    ai_unrealized: { icon: '💡', color: 'from-teal-500 to-blue-600' },
    efficiency_optimizer: { icon: '⚙️', color: 'from-blue-500 to-indigo-600' },
    ai_curious: { icon: '🔬', color: 'from-purple-500 to-pink-600' },
    steady_performer: { icon: '📊', color: 'from-orange-500 to-red-600' },
    early_explorer: { icon: '🌱', color: 'from-yellow-500 to-orange-600' }
  };
  const config = personaConfig[persona] || personaConfig.early_explorer;

  return (
    <Card variant="default" className={`bg-gradient-to-r ${config.color} text-white`}>
      <div className="flex items-center gap-4 mb-4">
        <div className="text-5xl">{config.icon}</div>
        <div>
          <div className="text-sm uppercase tracking-wide opacity-90">{t.your_persona}</div>
          <h2 className="text-2xl font-bold">{t[`persona_${persona}`]}</h2>
        </div>
      </div>
      <p className="text-white opacity-90">Strong infrastructure but untapped AI potential</p>
    </Card>
  );
};

const BenchmarkChart = ({ data, language }) => {
  const t = translations[language];
  const bars = [
    { label: t.your_score, value: data.yourScore, color: 'bg-teal-600' },
    { label: t.industry_avg, value: data.industryAverage, color: 'bg-blue-400' },
    { label: t.national_avg, value: data.nationalAverage, color: 'bg-gray-400' },
    { label: t.top_performers, value: data.topPerformers, color: 'bg-green-600' }
  ];
  const maxValue = Math.max(...bars.map(b => b.value));

  return (
    <Card variant="default">
      <h3 className="text-xl font-bold text-gray-900 mb-2">{t.benchmark_title}</h3>
      <div className="space-y-4 mb-6">
        {bars.map((bar, i) => (
          <div key={i}>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">{bar.label}</span>
              <span className="text-lg font-bold text-gray-900">{bar.value}</span>
            </div>
            <div className="bg-gray-200 h-8 rounded-lg overflow-hidden">
              <div className={`h-full ${bar.color} transition-all duration-1000 flex items-center justify-end pr-3`} style={{ width: `${(bar.value / maxValue) * 100}%` }}>
                {bar.value >= 60 && <span className="text-white text-xs font-bold">{bar.value}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="p-4 bg-teal-50 rounded-lg">
        <div className="flex items-center gap-2 text-sm text-teal-800">
          <Award className="w-5 h-5" />
          <span className="font-semibold">Ahead of {Math.round((data.yourScore / data.industryAverage - 1) * 100)}% of companies</span>
        </div>
      </div>
    </Card>
  );
};

// ============================================================================
// PHASE 4: NEW VISUALIZATION COMPONENTS
// ============================================================================

const HeatMapVisualization = ({ heatmapData, language }) => {
  const t = translations[language];
  
  const areas = [
    { key: 'operations', label: t.heatmap_operations },
    { key: 'customer', label: t.heatmap_customer },
    { key: 'finance', label: t.heatmap_finance },
    { key: 'supplyChain', label: t.heatmap_supply },
    { key: 'compliance', label: t.heatmap_compliance }
  ];
  
  const getColorClass = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 70) return 'bg-green-400';
    if (score >= 60) return 'bg-yellow-400';
    if (score >= 50) return 'bg-orange-400';
    return 'bg-red-400';
  };

  return (
    <Card variant="default">
      <div className="flex items-center gap-3 mb-6">
        <Map className="w-8 h-8 text-teal-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.heatmap_title}</h2>
          <p className="text-sm text-gray-600">{t.heatmap_subtitle}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-5 gap-4">
        {areas.map(area => {
          const score = heatmapData[area.key];
          return (
            <div key={area.key} className="text-center">
              <div className={`${getColorClass(score)} h-32 rounded-lg flex items-center justify-center mb-3 shadow-lg transform transition-transform hover:scale-105`}>
                <div className="text-white">
                  <div className="text-4xl font-bold mb-1">{score}</div>
                  <div className="text-xs opacity-90">Opportunity</div>
                </div>
              </div>
              <div className="text-sm font-semibold text-gray-700">{area.label}</div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-6 flex items-center justify-center gap-6 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span>High (80+)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-400 rounded"></div>
          <span>Medium (60-79)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-400 rounded"></div>
          <span>Low (40-59)</span>
        </div>
      </div>
    </Card>
  );
};

const RadarChartVisualization = ({ dimensionsData, language }) => {
  const t = translations[language];
  
  const dimensions = [
    { key: 'data', label: t.radar_data },
    { key: 'technology', label: t.radar_technology },
    { key: 'skills', label: t.radar_skills },
    { key: 'governance', label: t.radar_governance },
    { key: 'strategy', label: t.radar_strategy }
  ];

  return (
    <Card variant="default">
      <div className="flex items-center gap-3 mb-6">
        <Radar className="w-8 h-8 text-teal-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.radar_title}</h2>
          <p className="text-sm text-gray-600">{t.radar_subtitle}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-5 gap-4">
        {dimensions.map(dim => {
          const score = dimensionsData[dim.key];
          return (
            <div key={dim.key} className="text-center">
              <div className="text-5xl font-bold text-teal-600 mb-2">{score}</div>
              <div className="text-sm font-semibold text-gray-700 mb-3">{dim.label}</div>
              <div className="bg-gray-200 h-3 rounded-full overflow-hidden">
                <div className="bg-teal-600 h-full transition-all duration-1000" style={{width: `${score}%`}} />
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <div className="text-sm text-blue-800">
          <strong>Average Readiness:</strong> {Math.round(Object.values(dimensionsData).reduce((a,b) => a+b, 0) / 5)}/100
        </div>
      </div>
    </Card>
  );
};

const RoadmapVisualization = ({ roadmapData, language }) => {
  const t = translations[language];
  
  const months = [
    { key: 'month1', data: roadmapData.month1, color: 'teal' },
    { key: 'month2', data: roadmapData.month2, color: 'blue' },
    { key: 'month3', data: roadmapData.month3, color: 'green' }
  ];

  return (
    <Card variant="default">
      <div className="flex items-center gap-3 mb-6">
        <Calendar className="w-8 h-8 text-teal-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.roadmap_title}</h2>
          <p className="text-sm text-gray-600">{t.roadmap_subtitle}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {months.map((month, idx) => (
          <div key={month.key} className={`bg-${month.color}-50 border-2 border-${month.color}-300 rounded-xl p-6`}>
            <div className={`bg-${month.color}-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4`}>
              {idx + 1}
            </div>
            
            <h3 className="text-xl font-bold text-center mb-2">{t.month} {idx + 1}: {month.data.title}</h3>
            <p className="text-sm text-gray-600 text-center mb-4 italic">{month.data.focus}</p>
            
            <div className="mb-4">
              <div className="font-semibold text-sm text-gray-700 mb-2">{t.goals}:</div>
              <ul className="space-y-2">
                {month.data.goals.map((goal, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className={`w-4 h-4 text-${month.color}-600 flex-shrink-0 mt-0.5`} />
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="mb-4">
              <div className="font-semibold text-sm text-gray-700 mb-2">{t.deliverables}:</div>
              <div className="flex flex-wrap gap-2">
                {month.data.deliverables.map((item, i) => (
                  <span key={i} className={`bg-${month.color}-100 text-${month.color}-800 px-2 py-1 rounded text-xs`}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
            
            <div className={`bg-${month.color}-100 p-3 rounded-lg`}>
              <div className="font-semibold text-xs text-gray-700 mb-1">{t.milestone}:</div>
              <div className={`text-sm text-${month.color}-800 font-semibold`}>{month.data.milestone}</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

// ============================================================================
// PHASE 5: DEMO VISUALIZATION COMPONENT
// ============================================================================

const DemoVisualization = ({ industry, language }) => {
  const t = translations[language];
  const demoRunning = useStore(appStore, state => state.demoRunning);
  const demoComplete = useStore(appStore, state => state.demoComplete);
  const activeDemoId = useStore(appStore, state => state.activeDemoId);
  
  const demo = AI_DEMOS[industry] || AI_DEMOS.startup;
  const iconMap = { ShoppingCart, Package, Activity, FileText, MessageSquare, Truck, Bot, AlertCircle };
  const DemoIcon = iconMap[demo.color === 'purple' ? 'ShoppingCart' : demo.color === 'orange' ? 'Package' : demo.color === 'red' ? 'Activity' : demo.color === 'blue' ? 'Truck' : demo.color === 'yellow' ? 'AlertCircle' : demo.color === 'indigo' ? 'FileText' : demo.color === 'teal' ? 'MessageSquare' : 'Bot'] || Bot;

  const runDemo = () => {
    appStore.setState({ demoRunning: true, demoComplete: false, activeDemoId: demo.id });
    setTimeout(() => {
      appStore.setState({ demoRunning: false, demoComplete: true });
    }, 2500);
  };

  const resetDemo = () => {
    appStore.setState({ demoRunning: false, demoComplete: false, activeDemoId: null });
  };

  return (
    <Card variant="default" className="animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <div className={`bg-${demo.color}-100 p-4 rounded-xl`}>
          <DemoIcon className={`w-10 h-10 text-${demo.color}-600`} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{demo.title}</h2>
          <p className="text-gray-600">{demo.subtitle}</p>
        </div>
      </div>

      {!activeDemoId && (
        <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl">
          <div className="text-6xl mb-4">🤖</div>
          <p className="text-gray-600 mb-6 text-lg">{t.demo_subtitle}</p>
          <Button variant="primary" size="lg" icon={Play} onClick={runDemo}>
            {t.demo_run}
          </Button>
        </div>
      )}

      {activeDemoId && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-50 rounded-lg p-6 border-2 border-gray-300">
            <h3 className="font-bold mb-4 flex items-center gap-2"><ImageIcon className="w-5 h-5" />{t.demo_input}</h3>
            <div className="bg-white rounded-lg p-8 border-2 border-dashed border-gray-300 text-center">
              <div className="text-6xl mb-4">{demo.input.placeholder.split(' ')[0]}</div>
              <div className="font-semibold text-gray-700">{demo.input.placeholder.slice(2)}</div>
              <div className="text-xs text-gray-500 mt-2">{demo.input.label}</div>
            </div>
          </div>

          <div className={`bg-${demo.color}-50 rounded-lg p-6 border-2 border-${demo.color}-300`}>
            <h3 className="font-bold mb-4 flex items-center gap-2">
              {demoRunning && <div className={`animate-pulse bg-${demo.color}-500 w-3 h-3 rounded-full`}></div>}
              {demoComplete && <CheckCircle2 className={`w-5 h-5 text-${demo.color}-600`} />}
              {t.demo_output}
            </h3>
            
            {demoRunning && (
              <div className="text-center py-16">
                <Brain className={`w-16 h-16 text-${demo.color}-600 mx-auto mb-4 animate-pulse`} />
                <div className="text-lg font-semibold">{t.demo_running}</div>
              </div>
            )}

            {demoComplete && (
              <div className="space-y-3 text-sm bg-white rounded-lg p-4">
                {demo.output.title && <div><div className="font-semibold text-gray-700">Title:</div><div>{demo.output.title}</div></div>}
                {demo.output.description && <div><div className="font-semibold text-gray-700">Description:</div><div className="text-gray-600">{demo.output.description}</div></div>}
                {demo.output.keywords && <div><div className="font-semibold text-gray-700 mb-2">Keywords:</div><div className="flex flex-wrap gap-1">{demo.output.keywords.map(tag => <span key={tag} className={`bg-${demo.color}-100 text-${demo.color}-800 px-2 py-1 rounded text-xs`}>{tag}</span>)}</div></div>}
                {demo.output.alert && <div className="bg-red-100 border-2 border-red-300 rounded p-3"><div className="font-bold text-red-800">{demo.output.alert}</div><div className="text-sm text-red-700 mt-1">{demo.output.issue}</div></div>}
                {demo.output.summary && <div><div className="font-semibold text-gray-700">Summary:</div><div className="text-gray-600">{demo.output.summary}</div></div>}
                {demo.output.savings && <div className="bg-green-100 border p-2 rounded"><div className="font-bold text-green-800">💰 {demo.output.savings}</div></div>}
              </div>
            )}
          </div>
        </div>
      )}

      {demoComplete && (
        <div>
          <div className="bg-gradient-to-r from-gray-100 to-gray-50 rounded-lg p-6 mb-4">
            <div className="font-bold text-gray-900 mb-4 text-lg">{t.demo_metrics}:</div>
            <div className="grid grid-cols-3 gap-6">
              {Object.entries(demo.metrics).map(([key, value]) => (
                <div key={key} className="text-center">
                  <div className="text-gray-600 text-sm capitalize mb-1">{key.replace('_', ' ')}</div>
                  <div className="text-2xl font-bold text-gray-900">{value}</div>
                </div>
              ))}
            </div>
          </div>
          <Button variant="outline" size="md" onClick={resetDemo} className="w-full">{t.demo_reset}</Button>
        </div>
      )}
    </Card>
  );
};

// ============================================================================
// RESULTS SCREEN WITH PHASE 4 TABS
// ============================================================================

const ResultsScreen = ({ results, onReset }) => {
  const language = useStore(appStore, state => state.language);
  const currentView = useStore(appStore, state => state.currentView);
  const t = translations[language];
  
  // Calculate Phase 4 data
  const heatmapData = calculateOpportunityHeatmap(results.rawData, results.opportunityScore);
  const dimensionsData = calculateReadinessDimensions(results.rawData);
  const roadmapData = generate90DayRoadmap(results.opportunities, results.rawData);

  return (
    <div className="max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🎯</div>
        <h1 className="text-4xl font-bold text-gray-900 mb-3">{t.results_title}</h1>
      </div>

      {/* Tab Navigation - NEW PHASE 4 */}
      <div className="flex gap-3 mb-8 overflow-x-auto">
        <button 
          onClick={() => appStore.setState({ currentView: 'overview' })}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            currentView === 'overview' 
              ? 'bg-teal-600 text-white shadow-lg' 
              : 'bg-white text-gray-700 hover:bg-teal-50'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          {t.view_overview}
        </button>
        <button 
          onClick={() => appStore.setState({ currentView: 'heatmap' })}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            currentView === 'heatmap' 
              ? 'bg-teal-600 text-white shadow-lg' 
              : 'bg-white text-gray-700 hover:bg-teal-50'
          }`}
        >
          <Map className="w-5 h-5" />
          {t.view_heatmap}
        </button>
        <button 
          onClick={() => appStore.setState({ currentView: 'roadmap' })}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            currentView === 'roadmap' 
              ? 'bg-teal-600 text-white shadow-lg' 
              : 'bg-white text-gray-700 hover:bg-teal-50'
          }`}
        >
          <Calendar className="w-5 h-5" />
          {t.view_roadmap}
        </button>
        <button 
          onClick={() => appStore.setState({ currentView: 'demo', demoRunning: false, demoComplete: false, activeDemoId: null })}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
            currentView === 'demo' 
              ? 'bg-purple-600 text-white shadow-lg' 
              : 'bg-white text-gray-700 hover:bg-purple-50'
          }`}
        >
          <Bot className="w-5 h-5" />
          {t.view_demo}
        </button>
      </div>

      {/* Overview View (Phases 1-3 content) */}
      {currentView === 'overview' && (
        <div className="space-y-8">
          {/* Main Scores */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card variant="info">
              <ScoreDisplay score={results.opportunityScore} label={t.opportunity_score} color="teal" />
            </Card>
            <Card variant="success">
              <ScoreDisplay score={results.readinessScore} label={t.readiness_score} color="green" />
            </Card>
          </div>

          {/* Persona */}
          <PersonaBadge persona={results.persona} language={language} />

          {/* Top Opportunities */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.top_opportunities}</h2>
            <div className="grid grid-cols-1 gap-4">
              {results.opportunities.map((opp) => (
                <OpportunityCard key={opp.id} opportunity={opp} language={language} />
              ))}
            </div>
          </div>

          {/* Business Impact */}
          <Card variant="default">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.business_impact}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-teal-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-8 h-8 text-teal-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{results.impact.hoursSaved}+</div>
                <div className="text-sm text-gray-600">{t.hours_saved}</div>
              </div>
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <DollarSign className="w-8 h-8 text-green-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{results.impact.costReduction}%</div>
                <div className="text-sm text-gray-600">{t.cost_reduction}</div>
              </div>
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <TrendingUp className="w-8 h-8 text-blue-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{results.impact.efficiency}%</div>
                <div className="text-sm text-gray-600">{t.efficiency_gain}</div>
              </div>
            </div>
          </Card>

          {/* Benchmark */}
          <BenchmarkChart data={results.benchmark} language={language} />
        </div>
      )}

      {/* Heat Map View - NEW PHASE 4 */}
      {currentView === 'heatmap' && (
        <div className="space-y-8">
          <HeatMapVisualization heatmapData={heatmapData} language={language} />
          <RadarChartVisualization dimensionsData={dimensionsData} language={language} />
        </div>
      )}

      {/* Roadmap View - NEW PHASE 4 */}
      {currentView === 'roadmap' && (
        <div>
          <RoadmapVisualization roadmapData={roadmapData} language={language} />
        </div>
      )}

      {/* Demo View - NEW PHASE 5 */}
      {currentView === 'demo' && (
        <div>
          <DemoVisualization industry={results.rawData.industry} language={language} />
        </div>
      )}

      {/* PDF Report Preview - Show what's included */}
      <Card variant="info" className="mt-8">
        <div className="flex items-center gap-3 mb-4">
          <FileText className="w-8 h-8 text-teal-600" />
          <div>
            <h3 className="text-xl font-bold text-gray-900">{t.report_title}</h3>
            <p className="text-sm text-gray-600">{t.report_includes}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
            <span>{t.report_item_scores}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
            <span>{t.report_item_persona}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
            <span>{t.report_item_opportunities}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
            <span>{t.report_item_roadmap}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
            <span>{t.report_item_benchmarks}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
            <span>{t.report_item_heatmap}</span>
          </div>
        </div>
      </Card>

      {/* Actions - PHASE 6 ENHANCED */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
        <PDFDownloadButton results={results} language={language} />
        <Button variant="secondary" size="lg" icon={Sparkles}>
          {t.book_consultation}
        </Button>
        <Button variant="outline" size="lg" onClick={onReset}>
          {t.reset}
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 6: PDF DOWNLOAD BUTTON COMPONENT
// ============================================================================

const PDFDownloadButton = ({ results, language }) => {
  const t = translations[language];
  const pdfGenerating = useStore(appStore, state => state.pdfGenerating);
  const pdfComplete = useStore(appStore, state => state.pdfComplete);
  const pdfError = useStore(appStore, state => state.pdfError);

  const handleDownload = async () => {
    await generatePDFReport(results, language);
  };

  if (pdfGenerating) {
    return (
      <Button variant="primary" size="lg" disabled className="relative">
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          {t.pdf_generating}
        </div>
      </Button>
    );
  }

  if (pdfComplete) {
    return (
      <Button variant="primary" size="lg" icon={CheckCircle2} onClick={handleDownload}>
        {t.pdf_complete} - Download Again
      </Button>
    );
  }

  if (pdfError) {
    return (
      <Button variant="accent" size="lg" icon={AlertCircle} onClick={handleDownload}>
        {t.pdf_retry}
      </Button>
    );
  }

  return (
    <Button variant="primary" size="lg" icon={Download} onClick={handleDownload}>
      {t.pdf_download}
    </Button>
  );
};

// ============================================================================
// OTHER SCREENS (keeping same from Phase 1-3)
// ============================================================================

const WelcomeScreen = ({ onStart, hasSavedSession }) => {
  const language = useStore(appStore, state => state.language);
  const t = translations[language];

  return (
    <div className="max-w-4xl mx-auto text-center py-12 animate-fade-in">
      <div className="mb-8">
        <div className="text-7xl mb-6">🚀</div>
        <h1 className="text-5xl font-bold text-gray-900 mb-4">{t.welcome}</h1>
        <p className="text-2xl text-teal-600 mb-8">{t.welcomeSubtitle}</p>
      </div>
      <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
        <div className="grid grid-cols-4 gap-6 mb-8">
          <div className="text-center">
            <div className="text-4xl font-bold text-teal-600 mb-2">1-6</div>
            <div className="text-sm text-gray-600">Phases Complete</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-teal-600 mb-2">5</div>
            <div className="text-sm text-gray-600">Questions</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-teal-600 mb-2">2</div>
            <div className="text-sm text-gray-600">Minutes</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-green-600 mb-2">60%</div>
            <div className="text-sm text-gray-600">Progress</div>
          </div>
        </div>
        <div className="space-y-4">
          <Button variant="primary" size="lg" icon={Play} onClick={() => onStart(false)} className="w-full max-w-md mx-auto">
            {t.startButton}
          </Button>
          {hasSavedSession && (
            <Button variant="outline" size="md" icon={RotateCcw} onClick={() => onStart(true)} className="w-full max-w-md mx-auto">
              {t.continueSession}
            </Button>
          )}
        </div>
      </div>
      
      {/* Phase 6 Feature Highlight */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl p-6 mb-6">
        <h3 className="text-xl font-bold mb-4">🆕 New in Phase 6: PDF Reports</h3>
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <FileText className="w-8 h-8 mx-auto mb-2" />
            <div className="font-semibold">Professional</div>
            <div className="text-xs opacity-90">Branded PDF</div>
          </div>
          <div>
            <Download className="w-8 h-8 mx-auto mb-2" />
            <div className="font-semibold">Instant</div>
            <div className="text-xs opacity-90">Quick download</div>
          </div>
          <div>
            <BarChart3 className="w-8 h-8 mx-auto mb-2" />
            <div className="font-semibold">Complete</div>
            <div className="text-xs opacity-90">All results</div>
          </div>
          <div>
            <Send className="w-8 h-8 mx-auto mb-2" />
            <div className="font-semibold">Shareable</div>
            <div className="text-xs opacity-90">Email/WhatsApp</div>
          </div>
        </div>
      </div>
      
      {/* Phase 5 Feature Highlight */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl p-6">
        <h3 className="text-xl font-bold mb-4">🎉 New in Phase 5: Live AI Demos</h3>
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <Bot className="w-8 h-8 mx-auto mb-2" />
            <div className="font-semibold">8 Demos</div>
            <div className="text-xs opacity-90">Industry-specific</div>
          </div>
          <div>
            <Zap className="w-8 h-8 mx-auto mb-2" />
            <div className="font-semibold">Real-time</div>
            <div className="text-xs opacity-90">Interactive AI</div>
          </div>
          <div>
            <Target className="w-8 h-8 mx-auto mb-2" />
            <div className="font-semibold">Live Results</div>
            <div className="text-xs opacity-90">See AI work</div>
          </div>
          <div>
            <BarChart3 className="w-8 h-8 mx-auto mb-2" />
            <div className="font-semibold">Metrics</div>
            <div className="text-xs opacity-90">Performance data</div>
          </div>
        </div>
      </div>
      
      <div className="text-sm text-gray-500 mt-6">
        <Save className="w-4 h-4 inline mr-2" />
        {t.saved}
      </div>
    </div>
  );
};

const QuestionScreen = ({ question, value, onChange, error }) => {
  const isMultiple = question.type === 'multiple';
  const selectedValues = isMultiple ? (value || []) : null;
  const selectedValue = !isMultiple ? value : null;

  const handleSelect = (optionId) => {
    if (isMultiple) {
      const newValues = selectedValues.includes(optionId) 
        ? selectedValues.filter(v => v !== optionId) 
        : [...selectedValues, optionId];
      onChange(newValues);
    } else {
      onChange(optionId);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">{question.title}</h2>
        <p className="text-lg text-gray-600">{question.question}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
        {question.options.map(option => (
          <SelectionCard
            key={option.id}
            option={option}
            selected={isMultiple ? selectedValues.includes(option.id) : selectedValue === option.id}
            onClick={() => handleSelect(option.id)}
            multiSelect={isMultiple}
          />
        ))}
      </div>
      {error && (
        <div className="max-w-5xl mx-auto">
          <ErrorMessage message={error} />
        </div>
      )}
    </div>
  );
};

const Header = () => {
  const language = useStore(appStore, state => state.language);
  const t = translations[language];

  return (
    <header className="bg-gradient-to-r from-slate-900 to-slate-800 text-white py-4 px-6 shadow-lg rounded-lg mb-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{t.title}</h1>
            <p className="text-xs text-teal-300">{t.subtitle}</p>
          </div>
        </div>
        <LanguageToggle />
      </div>
    </header>
  );
};

const Footer = () => (
  <footer className="bg-slate-900 text-white py-6 px-6 mt-12 rounded-lg">
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-center items-center gap-3 mb-3">
        <div className="h-1 w-20 bg-orange-500"></div>
        <div className="h-1 w-20 bg-white"></div>
        <div className="h-1 w-20 bg-green-500"></div>
      </div>
      <div className="text-center text-sm text-gray-400">
        <p>Bharat AI Transformation Experience • Phases 1-6 Complete</p>
        <p className="mt-1">60% Complete • Ready for Phase 7</p>
      </div>
    </div>
  </footer>
);

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

export default function BharatAIComplete() {
  const language = useStore(appStore, state => state.language);
  const currentStep = useStore(appStore, state => state.currentStep);
  const questionnaireData = useStore(appStore, state => state.questionnaireData);
  const sessionStarted = useStore(appStore, state => state.sessionStarted);
  const isComplete = useStore(appStore, state => state.isComplete);
  const results = useStore(appStore, state => state.results);
  const showResults = useStore(appStore, state => state.showResults);
  
  const [error, setError] = useState('');
  const [hasSavedSession, setHasSavedSession] = useState(false);

  const t = translations[language];
  const currentQuestions = questions[language];
  const currentQuestion = currentQuestions[currentStep];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bharat-ai-session');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          setHasSavedSession(data.sessionStarted && !data.isComplete);
        } catch (e) {}
      }
    }
  }, []);

  const handleStart = (continueSession) => {
    if (!continueSession) {
      appStore.reset();
      appStore.setState({ 
        sessionStarted: true, 
        currentStep: 0, 
        questionnaireData: {}, 
        isComplete: false,
        currentView: 'overview' // Reset to overview
      });
    } else {
      appStore.setState({ sessionStarted: true });
    }
    setError('');
  };

  const handleAnswerChange = (value) => {
    setError('');
    appStore.setState({ questionnaireData: { ...questionnaireData, [currentQuestion.id]: value } });
  };

  const validateCurrentAnswer = () => {
    const currentAnswer = questionnaireData[currentQuestion.id];
    if (currentQuestion.type === 'multiple') {
      if (!currentAnswer || currentAnswer.length === 0) {
        setError(t.selectAtLeastOne);
        return false;
      }
    } else {
      if (!currentAnswer) {
        setError(t.pleaseSelect);
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentAnswer()) return;

    if (currentStep < currentQuestions.length - 1) {
      appStore.setState({ currentStep: currentStep + 1 });
      setError('');
    } else {
      // Calculate all scores including Phase 4 data
      const opportunityScore = calculateOpportunityScore(questionnaireData);
      const readinessScore = calculateReadinessScore(questionnaireData);
      const persona = classifyPersona(opportunityScore, readinessScore);
      const opportunities = getTopOpportunities(questionnaireData);
      const impact = calculateBusinessImpact(opportunityScore, questionnaireData);
      const benchmark = getBenchmarkData(questionnaireData, opportunityScore);

      const calculatedResults = {
        opportunityScore,
        readinessScore,
        persona,
        opportunities,
        impact,
        benchmark,
        rawData: questionnaireData
      };

      appStore.setState({ 
        isComplete: true,
        results: calculatedResults,
        showResults: true,
        currentView: 'overview' // Start on overview
      });
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      appStore.setState({ currentStep: currentStep - 1 });
      setError('');
    }
  };

  const handleReset = () => {
    if (confirm('Start over? All progress will be lost.')) {
      appStore.reset();
      setError('');
    }
  };

  if (!sessionStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
        <div className="max-w-7xl mx-auto">
          <Header />
          <WelcomeScreen onStart={handleStart} hasSavedSession={hasSavedSession} />
          <Footer />
        </div>
      </div>
    );
  }

  if (showResults && results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
        <div className="max-w-7xl mx-auto">
          <Header />
          <ResultsScreen results={results} onReset={handleReset} />
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <Header />
        <main className="px-6 py-8">
          <div className="mb-8">
            <ProgressBar current={currentStep + 1} total={currentQuestions.length} />
          </div>
          <QuestionScreen 
            question={currentQuestion} 
            value={questionnaireData[currentQuestion.id]} 
            onChange={handleAnswerChange} 
            error={error} 
          />
          <div className="flex items-center justify-between mt-12 max-w-5xl mx-auto">
            <div>
              {currentStep > 0 && (
                <Button variant="ghost" size="md" icon={ArrowLeft} onClick={handleBack}>
                  {t.back}
                </Button>
              )}
            </div>
            <div className="text-sm text-gray-500">
              <Save className="w-4 h-4 inline mr-2" />
              {t.saved}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="md" onClick={handleReset}>
                {t.reset}
              </Button>
              <Button variant="primary" size="md" icon={ArrowRight} onClick={handleNext}>
                {currentStep === currentQuestions.length - 1 ? t.finish : t.next}
              </Button>
            </div>
          </div>
        </main>
        <Footer />
        <style jsx global>{`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 0.5s ease-out;
          }
        `}</style>
      </div>
    </div>
  );
}
