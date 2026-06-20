import { MoodCategory, WellnessActivityType, EmotionalStory, MoodEntry, UserProfile, BurnoutScore, ExamInfo, ChatMessage } from './types'

// ===== EXAM CONFIGURATIONS =====

export const EXAM_TYPES: Record<string, ExamInfo> = {
  NEET: {
    name: 'NEET',
    fullName: 'National Eligibility cum Entrance Test',
    icon: '🩺',
    color: '#E74C3C',
    subjects: ['Physics', 'Chemistry', 'Biology', 'Botany', 'Zoology'],
    description: 'Medical entrance exam for MBBS/BDS admissions',
    stressFactors: ['MCQ pattern pressure', 'Negative marking anxiety', 'Biology memorization load', 'Competition intensity'],
  },
  JEE: {
    name: 'JEE',
    fullName: 'Joint Entrance Examination',
    icon: '⚙️',
    color: '#2980B9',
    subjects: ['Mathematics', 'Physics', 'Chemistry', 'Calculus', 'Mechanics'],
    description: 'Engineering entrance exam for IITs and NITs',
    stressFactors: ['Complex problem solving', 'Time pressure', 'Math heavy syllabus', 'Rank competition'],
  },
  CUET: {
    name: 'CUET',
    fullName: 'Common University Entrance Test',
    icon: '🎓',
    color: '#8E44AD',
    subjects: ['Domain Subjects', 'General Test', 'Languages', 'Current Affairs'],
    description: 'Central university admission test',
    stressFactors: ['Multi-subject preparation', 'University seat anxiety', 'Score percentile pressure'],
  },
  CAT: {
    name: 'CAT',
    fullName: 'Common Admission Test',
    icon: '💼',
    color: '#E67E22',
    subjects: ['VARC', 'DILR', 'Quantitative Ability', 'Logical Reasoning'],
    description: 'MBA entrance exam for IIMs',
    stressFactors: ['Time management under pressure', 'Section-wise cutoffs', 'Mock test performance anxiety'],
  },
  GATE: {
    name: 'GATE',
    fullName: 'Graduate Aptitude Test in Engineering',
    icon: '🔬',
    color: '#16A085',
    subjects: ['Core Subject', 'Engineering Math', 'General Aptitude', 'Numerical Analysis'],
    description: 'Postgraduate engineering entrance and PSU recruitment',
    stressFactors: ['Depth of technical knowledge', 'Numerical accuracy', 'Limited attempts mindset'],
  },
  UPSC: {
    name: 'UPSC',
    fullName: 'Union Public Service Commission',
    icon: '🏛️',
    color: '#2C3E50',
    subjects: ['History', 'Geography', 'Polity', 'Economy', 'Science & Tech', 'Current Affairs', 'Essay'],
    description: 'Civil services exam for IAS/IPS and other services',
    stressFactors: ['Vast syllabus overwhelm', 'Multi-year preparation fatigue', 'Uncertainty and rejection fear', 'Social pressure'],
  },
  SAT: {
    name: 'SAT',
    fullName: 'Scholastic Assessment Test',
    icon: '🌎',
    color: '#27AE60',
    subjects: ['Reading', 'Writing', 'Math', 'Essay (optional)'],
    description: 'US college admission standardized test',
    stressFactors: ['English proficiency anxiety', 'Score reporting pressure', 'College acceptance fear'],
  },
  BOARD: {
    name: 'BOARD',
    fullName: 'Board Examinations (10th/12th)',
    icon: '📖',
    color: '#F39C12',
    subjects: ['Mathematics', 'Science', 'Social Studies', 'English', 'Regional Language'],
    description: 'Secondary and Senior Secondary Board exams',
    stressFactors: ['First major exam pressure', 'Parent expectations', 'Percentage anxiety', 'Peer comparison'],
  },
}

// ===== MOOD CATEGORIES (Universal + User-Type-Specific) =====

export const BASE_MOOD_CATEGORIES: Record<string, MoodCategory> = {
  'Exam Anxiety': {
    emoji: '😰',
    color: '#E74C3C',
    description: 'Pre-exam worry, performance fear, and test dread',
    activities: ['4-7-8 breathing', 'Mock test simulation', 'Positive visualization', 'Quick revision'],
    questions: ['How anxious are you about upcoming exams?', 'What is the main source of exam fear?', 'Have you prepared enough?'],
  },
  'Study Focus': {
    emoji: '🔬',
    color: '#2980B9',
    description: 'Concentration, retention, and learning efficiency',
    activities: ['Pomodoro session', 'Mind mapping', 'Active recall practice', 'Distraction-free zone'],
    questions: ['How well are you able to concentrate?', 'Are concepts sticking?', 'What is breaking your focus?'],
  },
  'Burnout': {
    emoji: '🔥',
    color: '#C0392B',
    description: 'Mental exhaustion from prolonged study or work pressure',
    activities: ['Complete rest day', 'Nature break', 'Creative hobby', 'Social reconnection'],
    questions: ['How mentally drained do you feel?', 'When did you last take a proper break?', 'What is fuelling your burnout?'],
  },
  'Motivation': {
    emoji: '🎯',
    color: '#8B5CF6',
    description: 'Drive, purpose, and academic/career ambition',
    activities: ['Goal review session', 'Success story reading', 'Vision board update', 'Reward planning'],
    questions: ['What is driving you today?', 'How clear is your goal?', 'What would reignite your passion?'],
  },
  'Productivity': {
    emoji: '📈',
    color: '#10B981',
    description: 'Output, efficiency, and daily accomplishment',
    activities: ['Task prioritization', 'Time blocking', 'Weekly review', 'Progress tracking'],
    questions: ['How much did you accomplish today?', 'Were you efficient with your time?', 'What slowed you down?'],
  },
  'Energy': {
    emoji: '⚡',
    color: '#F59E0B',
    description: 'Physical and mental vitality for sustained effort',
    activities: ['Power walk', 'Healthy snack', '20-min power nap', 'Cold water splash'],
    questions: ['How is your energy level?', 'Did you eat and sleep well?', 'What is draining your energy?'],
  },
  'Sleep': {
    emoji: '😴',
    color: '#3B82F6',
    description: 'Sleep quality, rest, and recovery',
    activities: ['Wind-down routine', 'No screens 1 hour before sleep', 'Relaxing music', 'Journaling before bed'],
    questions: ['How many hours did you sleep?', 'How restful was your sleep?', 'Any racing thoughts at night?'],
  },
  'Confidence': {
    emoji: '💪',
    color: '#059669',
    description: 'Self-belief, capability, and positive self-regard',
    activities: ['Past wins review', 'Affirmation practice', 'Small win celebration', 'Mentor conversation'],
    questions: ['How confident do you feel?', 'Any self-doubt today?', 'What would boost your confidence?'],
  },
  'Stress': {
    emoji: '😤',
    color: '#DC2626',
    description: 'Pressure, overwhelm, and tension levels',
    activities: ['Stress relief exercise', 'Progressive muscle relaxation', 'Vent journaling', 'Quick meditation'],
    questions: ["What's causing stress today?", 'How manageable does it feel?', 'What support do you need?'],
  },
  'Balance': {
    emoji: '⚖️',
    color: '#0891B2',
    description: 'Harmony between studies/work, rest, and personal life',
    activities: ['Hobby time', 'Friend/family call', 'Boundary setting', 'Leisure reading'],
    questions: ['Are you balancing study and life well?', 'When did you last have fun?', 'What needs more attention?'],
  },
}

export const PROFESSIONAL_MOOD_CATEGORIES: Record<string, MoodCategory> = {
  'Work Stress': {
    emoji: '💼',
    color: '#7C3AED',
    description: 'Workplace pressure, deadlines, and professional demands',
    activities: ['Desk meditation', 'Priority matrix', 'Walk break', 'Colleague check-in'],
    questions: ['What work pressures are you facing?', 'How are deadlines affecting you?', 'Do you feel supported?'],
  },
  'Career Anxiety': {
    emoji: '📊',
    color: '#BE123C',
    description: 'Uncertainty about career growth and professional future',
    activities: ['Skills gap analysis', 'Mentor call', 'Career journaling', 'LinkedIn learning'],
    questions: ['Any career worries today?', 'How clear is your career path?', 'What would bring clarity?'],
  },
  ...BASE_MOOD_CATEGORIES,
}

export const getMoodCategoriesForUserType = (userType: string): Record<string, MoodCategory> => {
  if (userType === 'student') return BASE_MOOD_CATEGORIES
  if (userType === 'professional') return PROFESSIONAL_MOOD_CATEGORIES
  return BASE_MOOD_CATEGORIES
}

// ===== WELLNESS ACTIVITIES =====

export const WELLNESS_ACTIVITIES: Record<string, WellnessActivityType> = {
  meditation: { name: 'Meditation', icon: '🧘', xp: 30, duration_options: [5, 10, 15, 20, 30] },
  breathing: { name: 'Deep Breathing', icon: '🌬️', xp: 15, duration_options: [2, 5, 10] },
  journal: { name: 'Journaling', icon: '📝', xp: 25, duration_options: [10, 15, 20] },
  exercise: { name: 'Exercise', icon: '💪', xp: 40, duration_options: [15, 30, 45, 60] },
  gratitude: { name: 'Gratitude Practice', icon: '🙏', xp: 20, duration_options: [5, 10, 15] },
  nature: { name: 'Nature Walk', icon: '🌳', xp: 35, duration_options: [15, 30, 45] },
  reading: { name: 'Mindful Reading', icon: '📚', xp: 25, duration_options: [15, 30, 45] },
  creative: { name: 'Creative Activity', icon: '🎨', xp: 30, duration_options: [15, 30, 45, 60] },
  cold_water: { name: 'Cold Splash', icon: '💦', xp: 10, duration_options: [2, 5] },
  power_nap: { name: 'Power Nap', icon: '💤', xp: 20, duration_options: [10, 20] },
  music: { name: 'Calm Music', icon: '🎵', xp: 15, duration_options: [10, 20, 30] },
  social: { name: 'Social Connect', icon: '👥', xp: 25, duration_options: [15, 30, 60] },
}

// ===== MINDFULNESS EXERCISES =====

export const MINDFULNESS_EXERCISES = [
  {
    id: '478',
    name: '4-7-8 Breathing',
    icon: '🌬️',
    duration: 2,
    description: 'Inhale 4 counts, hold 7, exhale 8. Activates your parasympathetic nervous system.',
    steps: ['Sit comfortably and close your eyes', 'Inhale through nose for 4 counts', 'Hold your breath for 7 counts', 'Exhale completely through mouth for 8 counts', 'Repeat 4 cycles'],
    benefit: 'Reduces anxiety and cortisol in under 3 minutes',
  },
  {
    id: 'box',
    name: 'Box Breathing',
    icon: '📦',
    duration: 3,
    description: 'Used by Navy SEALs for stress control. Inhale, hold, exhale, hold — 4 counts each.',
    steps: ['Breathe in for 4 counts', 'Hold for 4 counts', 'Exhale for 4 counts', 'Hold for 4 counts', 'Repeat 5 cycles'],
    benefit: 'Regulates heart rate and calms the nervous system',
  },
  {
    id: 'grounding',
    name: '5-4-3-2-1 Grounding',
    icon: '🌍',
    duration: 3,
    description: 'Sensory grounding technique to stop panic and anxiety spirals instantly.',
    steps: ['Name 5 things you can SEE', 'Name 4 things you can TOUCH', 'Name 3 things you can HEAR', 'Name 2 things you can SMELL', 'Name 1 thing you can TASTE'],
    benefit: 'Breaks the anxiety loop and brings you back to the present',
  },
  {
    id: 'pmr',
    name: 'Progressive Relaxation',
    icon: '🛋️',
    duration: 5,
    description: 'Systematically tense and release each muscle group to release physical stress.',
    steps: ['Start with your feet — tense for 5 seconds', 'Release and notice the relaxation', 'Move to calves, thighs, abdomen', 'Continue through chest, arms, shoulders', 'End with face and scalp'],
    benefit: 'Releases exam-prep physical tension stored in muscles',
  },
  {
    id: 'visualize',
    name: 'Success Visualization',
    icon: '✨',
    duration: 5,
    description: 'Mentally rehearse your exam success to build confidence and reduce fear.',
    steps: ['Close your eyes and take 3 deep breaths', 'Imagine walking into the exam hall calmly', 'See yourself reading questions with clarity', 'Visualize answering confidently', 'Feel the satisfaction of finishing well'],
    benefit: 'Primes your brain for performance and reduces anticipatory anxiety',
  },
]

// ===== EMOTIONAL STORIES =====

const EMOTIONAL_STORIES: Record<string, EmotionalStory[]> = {
  low_mood: [
    { title: 'The Storm Before the Calm', message: 'Every storm runs out of rain eventually. Your current feelings are valid and temporary — brighter days are coming.', tip: 'Focus on one small, achievable task right now.' },
    { title: 'Growth Through Challenge', message: 'Like a seed pushing through dense soil, growth often comes with resistance. You are building resilience that will carry you far.', tip: 'Write down one thing you are proud of today, no matter how small.' },
  ],
  anxiety: [
    { title: 'The Wave', message: 'Exam anxiety rides in like waves — it rises, peaks, and always recedes. You have survived every wave before this one.', tip: 'Try the 4-7-8 breathing technique for 2 minutes right now.' },
    { title: 'Your Safe Harbor', message: 'Within you exists a place of deep calm that no exam can take away. The anxiety makes it harder to find, but it is always there.', tip: 'Place your hand on your chest and take 3 slow, deliberate breaths.' },
  ],
  stressed: [
    { title: 'One Step at a Time', message: "You don't have to solve the entire syllabus today. Just the next chapter, the next problem, the next page.", tip: 'Break your biggest current task into 3 tiny steps.' },
    { title: 'Pressure Forges Diamonds', message: 'The pressure you feel is shaping your character in ways you cannot yet see. Every great achiever has stood exactly where you stand.', tip: 'Take a 10-minute complete break — no phone, no books.' },
  ],
  low_motivation: [
    { title: 'Small Sparks Start Big Fires', message: "You don't need blazing motivation to begin. Just the tiniest spark of action is enough — the momentum will follow.", tip: 'Open your notes and study for just 5 minutes. That is all.' },
    { title: 'Your Future Self is Watching', message: 'The work you do today is a gift to your future self. Imagine them thanking you a year from now for not giving up today.', tip: 'Write a message to your future self about why this matters.' },
  ],
  burnout: [
    { title: 'Rest is Not Surrender', message: 'Taking a break is not weakness — it is strategy. Elite athletes build recovery into their training. You must too.', tip: 'Give yourself full permission to rest completely for the next 30 minutes.' },
    { title: 'The Battery Analogy', message: 'Even the most powerful devices need recharging. You cannot pour from an empty cup. Rest is productive.', tip: 'Do one thing today that is purely for joy, with zero guilt.' },
  ],
  sleep_struggle: [
    { title: 'Your Brain Works at Night', message: 'While you sleep, your brain consolidates everything you studied. Sleep is not wasted time — it is when learning gets locked in.', tip: 'Try progressive muscle relaxation before bed tonight.' },
    { title: 'The Gift of Morning', message: 'Every morning is a completely fresh start. Tonight\'s restlessness does not define tomorrow\'s performance.', tip: 'Write down your 3 worries on paper, then close the notebook.' },
  ],
  exam_pressure: [
    { title: 'You Are More Than Your Score', message: 'This exam is one chapter in a very long, rich story that is your life. Your worth is not contained in a rank or a percentile.', tip: 'Think of 3 qualities about yourself that no exam can measure.' },
    { title: 'The Preparation is Done', message: 'Every hour you have studied has been deposited in your brain. You cannot cram more in the last moments — trust your preparation.', tip: 'Revise your strongest topics to build confidence, not your weakest.' },
  ],
  positive: [
    { title: 'Capture This Moment', message: 'You are in a good place right now. Bottle this feeling — remember exactly what contributed to it so you can recreate it.', tip: 'Write down what made today positive so you can return to it.' },
    { title: 'Your Momentum is Real', message: 'This energy and positivity are real and earned. Let them carry you further. Share your light with someone who needs it.', tip: 'Reach out to a fellow student and offer encouragement.' },
  ],
}

// ===== AI COMPANION ENGINE =====

interface AIContext {
  profile: UserProfile | null
  recentMoods: MoodEntry[]
  conversationHistory: ChatMessage[]
  currentMessage: string
}

export class WellnessAI {
  static generateResponse(ctx: AIContext): string {
    const { profile, recentMoods, currentMessage, conversationHistory } = ctx
    const msg = currentMessage.toLowerCase()
    const userName = profile?.display_name || 'friend'
    const examType = profile?.exam_type || ''
    const userType = profile?.user_type || 'general'

    // Detect intent
    const isGreeting = /^(hi|hello|hey|good morning|good evening|good afternoon|sup|yo)\b/.test(msg)
    const isCrisis = /(suicide|self.harm|end it|don't want to live|hopeless|give up life|can't go on)/.test(msg)
    const isBurnout = /(burnout|burned out|exhausted|can't study|no energy|drained|empty)/.test(msg)
    const isExamFear = /(scared|afraid|terrified|fear|panic|fail|failure|nervous about exam|exam tomorrow)/.test(msg)
    const isMotivation = /(motivat|inspire|give up|losing hope|why bother|what's the point|worthless)/.test(msg)
    const isSleep = /(can't sleep|insomnia|not sleeping|sleep|awake at night|tired)/.test(msg)
    const isStudyHelp = /(study tip|how to study|memorize|remember|revision|technique|schedule)/.test(msg)
    const isCoping = /(cope|deal with|manage|handle|overcome|strategy|help me)/.test(msg)
    const isGratitude = /(thank|grateful|happy|great day|good day|feeling good)/.test(msg)

    // Crisis response — always first
    if (isCrisis) {
      return `${userName}, I hear you, and what you're feeling matters deeply. Please know you are not alone in this. 💙\n\nIf you are in immediate distress, please reach out right now:\n\n• **iCall (India):** 9152987821\n• **Vandrevala Foundation:** 1860-2662-345 (24x7)\n• **NIMHANS Helpline:** 080-46110007\n• **Emergency:** 112\n\nThese are free, confidential services. You deserve support. Would you like me to suggest some grounding exercises while you reach out?`
    }

    if (isGreeting && conversationHistory.length <= 2) {
      const recentAvg = recentMoods.length > 0 ? (recentMoods.slice(0, 5).reduce((a, b) => a + b.mood_score, 0) / Math.min(recentMoods.length, 5)).toFixed(1) : null
      const examContext = examType ? ` I know you're on the ${examType} journey` : ''
      const moodContext = recentAvg ? ` Your recent average mood has been ${recentAvg}/10` : ''
      return `Hey ${userName}! 👋 Great to have you here.${examContext}.${moodContext}\n\nI'm your personal wellness companion — always here to listen, support, and guide you. How are you really feeling today? You can talk to me about anything — exam stress, study tips, burnout, or just a tough day.`
    }

    if (isCrisis === false && isBurnout) {
      const examAdvice = examType
        ? `For ${examType} preparation specifically, remember that consistent 70% effort over time outperforms burnout-inducing 100% sprints.`
        : 'Sustainable effort beats burnout every time.'

      return `${userName}, what you are describing sounds like genuine burnout — and I want you to know: **it is okay to stop and rest.** 🛡️\n\n${examAdvice}\n\n**Immediate steps:**\n• Stop all studying right now for 30–60 minutes\n• Drink water and eat something nourishing\n• Step outside, even for 5 minutes\n• Do the 4-7-8 breathing exercise (in the Mindfulness tab)\n\n**This week:** Plan at least 1 complete rest day — your brain consolidates learning during rest.\n\nBurnout is your mind's protection mechanism, not weakness. Can you tell me what your daily schedule looks like? I'd like to help you build a more sustainable routine.`
    }

    if (isExamFear) {
      const examSpecific: Record<string, string> = {
        NEET: "For NEET, remember: Biology is your friend — it rewards consistent memorization over pure intelligence. Your preparation has been building.",
        JEE: "For JEE, trust your problem-solving practice. Speed comes with exposure. Every mock test has made you sharper.",
        UPSC: "For UPSC, the breadth of your knowledge matters more than perfection on any single topic. Your journey of learning IS the preparation.",
        CAT: "For CAT, time management IS the skill being tested. You've practiced this. Trust your instincts on section selection.",
        GATE: "For GATE, your deep technical knowledge is real. The paper rewards those who stay calm and systematic.",
        DEFAULT: "Every expert once stood where you stand — nervous before a challenge. That nervousness means you care, and caring means you've prepared.",
      }

      const advice = examSpecific[examType] || examSpecific.DEFAULT

      return `${userName}, exam fear is so real — and so valid. Your nervous system is just trying to protect you. 💙\n\n${advice}\n\n**Right now, try this:**\n1. Close your eyes and take 3 deep breaths\n2. Say out loud: "I have prepared. I am ready. I will do my best."\n3. Remember: one exam cannot define your entire worth or future\n\n**Reframe:** Anxiety and excitement feel identical physically. Your body is READY, not scared.\n\nWhat part of the exam feels most overwhelming? Let's talk through it specifically.`
    }

    if (isMotivation) {
      return `${userName}, the fact that you're here, talking about it, tells me you haven't actually given up. 🔥\n\nMotivation is not a constant feeling — it's a skill, and even the most successful people lose it regularly. Here's what actually works:\n\n**The 2-Minute Rule:** Tell yourself you'll study for JUST 2 minutes. That's it. You'll almost always continue once started.\n\n**Why it works:** Action creates motivation, not the other way around.\n\n**Your 'Why':** What made you start this journey? That reason is still there, even when buried under exhaustion.\n\n${examType ? `Every topper who ever cleared ${examType} had moments exactly like this one.` : 'Every achiever has days like this.'} The difference was not talent — it was showing up anyway.\n\nCan you tell me what originally motivated you to pursue this? Let's rediscover that spark together.`
    }

    if (isSleep) {
      return `${userName}, poor sleep during exam prep is extremely common — and it creates a brutal cycle where exhaustion makes it harder to sleep. 😴\n\n**Tonight's plan:**\n1. Stop studying 1 hour before bed\n2. Write down tomorrow's 3 tasks on paper (removes them from your mind)\n3. Do the Progressive Relaxation exercise (in the Mindfulness tab)\n4. Keep your room cool and dark\n5. No screens in bed\n\n**Important:** 7–8 hours of sleep helps you retain 40% more of what you studied vs. studying instead of sleeping.\n\n**If racing thoughts keep you up:** The 4-7-8 breathing technique (Mindfulness tab) activates your body's natural sleep mechanism in minutes.\n\nHow long has sleep been a struggle for you?`
    }

    if (isStudyHelp) {
      const examTips: Record<string, string> = {
        NEET: "**NEET Study Tips:**\n• Use NCERT as your Bible — 70% of questions are NCERT-based\n• Make mind maps for Biology chapters\n• Solve 50+ MCQs daily from previous years\n• Weekly revision of formula sheets",
        JEE: "**JEE Study Tips:**\n• Concept clarity over formula mugging\n• Practice one full chapter before moving on\n• Time yourself on every problem set\n• Weekly mock tests are non-negotiable",
        UPSC: "**UPSC Study Tips:**\n• Current affairs daily: 30 min newspaper + 30 min notes\n• Answer writing practice: 3 answers daily minimum\n• Previous years' papers are your best teacher\n• Build inter-linkages between subjects",
        CAT: "**CAT Study Tips:**\n• Mock tests every weekend — analyze every wrong answer\n• Build a personal error log\n• Reading habit: 30 min of quality content daily\n• Speed + accuracy: practice both separately",
        GATE: "**GATE Study Tips:**\n• Standard textbooks over coaching material\n• Previous 10 years' papers: solve 3 times\n• Build formula sheet weekly\n• Numerical practice: 20 problems per topic",
        DEFAULT: "**Universal Study Techniques:**\n• Spaced repetition: review after 1 day, 3 days, 1 week\n• Active recall: close notes and test yourself\n• Pomodoro: 25 min focus, 5 min break\n• Teach it: explain concepts to a wall if needed",
      }

      return `${userName}, here are evidence-based strategies tailored for you! 📚\n\n${examTips[examType] || examTips.DEFAULT}\n\n**Universal principles:**\n• Study your hardest topics when your energy is highest\n• Short frequent sessions beat long exhausting marathons\n• Sleep after studying locks in memory\n\nWould you like a personalized daily schedule or advice on a specific subject or topic?`
    }

    if (isCoping) {
      return `${userName}, here are your most effective tools right now 🛠️\n\n**For immediate relief (< 5 min):**\n• 4-7-8 breathing — activates calm response\n• Cold water on face/wrists — resets nervous system\n• 5-4-3-2-1 grounding — stops anxiety spiral\n\n**For sustained coping:**\n• Daily 10-min morning journaling\n• Regular movement breaks every 90 minutes\n• Protective boundaries on social media\n• 1 activity daily that has NOTHING to do with studying\n\n**For emotional support:**\n• Talk to someone you trust — isolation amplifies stress\n• Remember that asking for help is strength, not weakness\n\nWhat specifically are you trying to cope with right now? I can give you more targeted support.`
    }

    if (isGratitude) {
      return `${userName}, that's wonderful to hear! 😊✨\n\nCapture this feeling — notice what made today good so you can recreate it. Positive days are data, just like difficult ones.\n\n**Make the most of this energy:**\n• Log your mood in the tracker to build your happiness pattern\n• Do something kind for someone today\n• Set tomorrow's top priority while you feel clear-headed\n\nKeep this momentum going! You deserve every good moment. 🌟`
    }

    // Context-aware response based on recent moods
    if (recentMoods.length > 0) {
      const avgScore = recentMoods.slice(0, 5).reduce((a, b) => a + b.mood_score, 0) / Math.min(recentMoods.length, 5)
      if (avgScore <= 4) {
        return `${userName}, I've noticed your recent mood has been on the lower side. I want you to know — it's completely okay to not be okay. 💙\n\nSometimes just acknowledging the difficulty is the first step. You don't need to fix everything right now.\n\n**Small steps for today:**\n• One glass of water right now\n• 5 minutes outside or near a window\n• One small task you can actually complete\n\nI'm here with you. What's weighing on you most today?`
      }
    }

    // Contextual fallback responses
    const fallbacks = [
      `${userName}, I hear you. Tell me more — what's happening in your world today? I'm fully here to listen. 🌿`,
      `That's something worth exploring, ${userName}. How long have you been feeling this way? And what usually helps you most when things get hard?`,
      `${userName}, you don't have to carry this alone. What's the heaviest thing on your mind right now? Let's work through it together.`,
      `I'm with you, ${userName}. Sometimes naming what we're feeling is the first step toward managing it. Can you describe it in more detail?`,
      `${userName}, your feelings are valid — every single one of them. What would feel most helpful right now: talking through it, a coping technique, or a bit of motivation?`,
    ]

    return fallbacks[Math.floor(Math.random() * fallbacks.length)]
  }

  static getPersonalizedSuggestions(moodCategory: string, moodScore: number, userType: string, examType: string): string[] {
    const examSuggestions: Record<string, Record<string, string[]>> = {
      'Exam Anxiety': {
        NEET: ['Review your best-memorized Biology chapter to build confidence', 'Practice 10 Biology MCQs — your strongest area', 'Remind yourself: NCERT is enough, and you know NCERT'],
        JEE: ['Solve a problem you know well — start with your strongest topic', 'Time yourself on a practice set to rebuild confidence', 'Remember: JEE rewards calm, systematic thinking'],
        UPSC: ['Read today\'s newspaper — routine builds calm', 'Review your answer writing from a recent practice', 'Remind yourself: UPSC selects persistent learners, not geniuses'],
        CAT: ['Take a short mock section to reactivate your rhythm', 'Review your personal error log — you\'ve grown significantly', 'Trust your 100 days of practice'],
        DEFAULT: ['Take 5 deep breaths before looking at your notes', 'Remind yourself of 3 previous challenges you overcame', 'Focus only on what is in your control today'],
      },
      'Burnout': {
        DEFAULT: ['Full rest is not failure — it is strategy', 'Do one thing purely for joy today, no guilt', 'Your brain consolidates learning during rest — this break IS productive'],
      },
      'Study Focus': {
        DEFAULT: ['Remove your phone from the room completely', 'Use the Pomodoro timer (25 min on, 5 min off)', 'Study hardest topics in your first session when focus is peak'],
      },
    }

    const generalSuggestions: Record<string, string[]> = {
      'Exam Anxiety': ['Use the 4-7-8 breathing technique right now', 'Review what you have prepared — not what you haven\'t', 'Anxiety is excitement misinterpreted — you are ready'],
      Burnout: ['Stop everything for 30 minutes — completely', 'Drink water and eat something nourishing', 'One rest day does not lose you the race'],
      'Study Focus': ['One subject at a time, no multitasking', 'Write your single next action on paper', 'Remove digital notifications for 45 minutes'],
      Motivation: ['Your future self is depending on today-you', 'Start with just 2 minutes — seriously, just 2', 'Review your original "why" for this journey'],
      Productivity: ['Write 3 specific goals for today, not more', 'Complete your hardest task first (eat the frog)', 'Celebrate each completion — dopamine is your friend'],
      Energy: ['Cold water on your face right now', '5 minutes of movement — even stretching counts', 'A 20-minute nap before 3 PM restores focus completely'],
      Sleep: ['No screens 60 minutes before bed tonight', 'Write tomorrow\'s tasks on paper to clear your mind', 'Progressive muscle relaxation (5 min) before sleep'],
      Confidence: ['List 3 things you have learned this week', 'Remember a previous challenge you thought was impossible', 'One small win today is enough to build momentum'],
      Stress: ['What is one thing you can control right now?', 'Physical movement metabolizes stress hormones', 'Talk to someone — sharing halves the burden'],
      Balance: ['Schedule one non-study activity like a meeting', 'Your worth is not your productivity', 'Rest is part of peak performance, not the absence of it'],
    }

    const examSpecific = examSuggestions[moodCategory]?.[examType] || examSuggestions[moodCategory]?.DEFAULT
    const general = generalSuggestions[moodCategory] || []

    let base = [...(examSpecific || []), ...general].slice(0, 4)

    if (moodScore <= 3) {
      base = ['Be very gentle with yourself today — you are doing enough', ...base.slice(0, 2)]
    } else if (moodScore >= 8) {
      base = ['Wonderful! Capture what made today good so you can repeat it', ...base.slice(0, 2)]
    }

    return base
  }

  static getEmotionalStory(moodCategory: string, moodScore: number): EmotionalStory {
    let category: string

    if (moodScore <= 4) {
      if (moodCategory === 'Exam Anxiety') category = 'exam_pressure'
      else if (moodCategory === 'Burnout') category = 'burnout'
      else if (['Anxiety', 'Stress'].includes(moodCategory)) category = 'anxiety'
      else if (moodCategory === 'Motivation') category = 'low_motivation'
      else if (moodCategory === 'Sleep') category = 'sleep_struggle'
      else category = 'low_mood'
    } else if (moodScore >= 7) {
      category = 'positive'
    } else {
      category = Math.random() > 0.5 ? 'stressed' : 'low_mood'
    }

    const stories = EMOTIONAL_STORIES[category] || EMOTIONAL_STORIES['low_mood']
    return stories[Math.floor(Math.random() * stories.length)]
  }

  static analyzePatterns(moodData: MoodEntry[]): {
    insight: string
    mostCommonCategory: string
    averageScore: number
    trend: string
    totalEntries: number
    confidence: number
  } {
    if (!moodData || moodData.length < 3) {
      return { insight: 'Log at least 3 mood entries to unlock AI pattern insights!', mostCommonCategory: '', averageScore: 0, trend: 'stable', totalEntries: moodData?.length || 0, confidence: 0 }
    }

    const categoryCounts: Record<string, number> = {}
    moodData.forEach((m) => { categoryCounts[m.mood_category] = (categoryCounts[m.mood_category] || 0) + 1 })
    const mostCommon = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0][0]

    const scores = moodData.map((m) => m.mood_score)
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length

    const recent = scores.slice(0, 5)
    const older = scores.slice(5, 10)

    let trend = 'stable'
    if (older.length >= 3) {
      const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length
      const olderAvg = older.reduce((a, b) => a + b, 0) / older.length
      if (recentAvg > olderAvg + 0.5) trend = 'improving'
      else if (recentAvg < olderAvg - 0.5) trend = 'declining'
    }

    const trendEmoji = trend === 'improving' ? '📈' : trend === 'declining' ? '📉' : '➡️'

    return {
      insight: `Your most tracked area is "${mostCommon}" with an average score of ${avgScore.toFixed(1)}/10. Your trend is ${trend} ${trendEmoji}. ${trend === 'declining' ? 'Consider talking to your AI companion about what\'s been difficult.' : trend === 'improving' ? 'Great progress — keep building on what\'s working!' : 'Your consistency is a strength.'}`,
      mostCommonCategory: mostCommon,
      averageScore: Math.round(avgScore * 10) / 10,
      trend,
      totalEntries: moodData.length,
      confidence: Math.min(moodData.length / 30, 1.0),
    }
  }

  static calculateBurnoutScore(moodData: MoodEntry[], studySessions: { duration_minutes: number; created_at: string }[]): BurnoutScore {
    if (!moodData || moodData.length === 0) {
      return { score: 0, level: 'low', factors: [], recommendations: [] }
    }

    let score = 0
    const factors: string[] = []

    // Factor 1: Recent average mood score
    const recent = moodData.slice(0, 7)
    const avgMood = recent.reduce((a, b) => a + b.mood_score, 0) / recent.length
    if (avgMood <= 3) { score += 3; factors.push('Very low mood scores this week') }
    else if (avgMood <= 5) { score += 1.5; factors.push('Below-average mood this week') }

    // Factor 2: Burnout category entries
    const burnoutEntries = moodData.filter(m => ['Burnout', 'Stress', 'Exam Anxiety'].includes(m.mood_category)).length
    const burnoutRatio = burnoutEntries / moodData.length
    if (burnoutRatio > 0.6) { score += 2.5; factors.push('High frequency of stress/burnout entries') }
    else if (burnoutRatio > 0.4) { score += 1; factors.push('Moderate stress pattern detected') }

    // Factor 3: Declining trend
    if (moodData.length >= 6) {
      const firstHalf = moodData.slice(0, 3).reduce((a, b) => a + b.mood_score, 0) / 3
      const secondHalf = moodData.slice(-3).reduce((a, b) => a + b.mood_score, 0) / 3
      if (firstHalf < secondHalf - 1.5) { score += 1.5; factors.push('Significant mood decline over time') }
    }

    // Factor 4: Sleep issues
    const sleepEntries = moodData.filter(m => m.mood_category === 'Sleep' && m.mood_score <= 4)
    if (sleepEntries.length >= 3) { score += 1.5; factors.push('Persistent sleep problems') }

    // Factor 5: Study overload
    if (studySessions.length > 0) {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      const weekSessions = studySessions.filter(s => new Date(s.created_at) > weekAgo)
      const weekHours = weekSessions.reduce((a, b) => a + b.duration_minutes, 0) / 60
      if (weekHours > 60) { score += 1.5; factors.push('Study hours exceed healthy limits this week') }
      else if (weekHours > 45) { score += 0.5; factors.push('High study volume this week') }
    }

    score = Math.min(score, 10)

    let level: BurnoutScore['level'] = 'low'
    if (score >= 7) level = 'critical'
    else if (score >= 5) level = 'high'
    else if (score >= 3) level = 'moderate'

    const recommendations: string[] = {
      low: ['Maintain your current balance', 'Keep up regular wellness activities', 'Continue your streak!'],
      moderate: ['Schedule one full rest evening this week', 'Add a 10-min mindfulness practice daily', 'Talk to your AI companion about what\'s weighing on you'],
      high: ['Take a 1-day complete rest immediately', 'Reduce study hours to 6 hours max for this week', 'Do the Progressive Relaxation exercise daily', 'Connect with a friend or mentor today'],
      critical: ['Stop all studying for 24–48 hours — this is urgent recovery', 'Talk to someone you trust about how you\'re feeling', 'Use the Crisis Support resources if needed', 'Your long-term performance depends on recovering NOW'],
    }[level]

    return { score: Math.round(score * 10) / 10, level, factors, recommendations }
  }
}

export function getMoodColor(score: number): string {
  const colors: Record<number, string> = {
    1: '#DC2626', 2: '#EF4444', 3: '#F87171', 4: '#FBBF24',
    5: '#FCD34D', 6: '#A3E635', 7: '#34D399', 8: '#10B981',
    9: '#059669', 10: '#047857',
  }
  return colors[score] || '#6B7280'
}

export function getMoodLabel(score: number): string {
  const labels: Record<number, string> = {
    1: 'Very Low', 2: 'Low', 3: 'Below Average', 4: 'Slightly Low',
    5: 'Neutral', 6: 'Slightly Good', 7: 'Good', 8: 'Very Good',
    9: 'Excellent', 10: 'Outstanding',
  }
  return labels[score] || 'Unknown'
}

export function getExamDaysRemaining(examDate: string | null): number | null {
  if (!examDate) return null
  const diff = new Date(examDate).getTime() - new Date().getTime()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}
