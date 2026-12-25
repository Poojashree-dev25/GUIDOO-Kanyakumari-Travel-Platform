import { env } from '../config/env.js';

const BUDGET_RATES_PER_PERSON_PER_DAY = {
  budget: { food: 450, stay: 900, transport: 350, activities: 200, other: 150 },
  moderate: { food: 850, stay: 2000, transport: 700, activities: 350, other: 300 },
  comfort: { food: 1400, stay: 3800, transport: 1200, activities: 550, other: 500 },
  luxury: { food: 2400, stay: 7200, transport: 2200, activities: 900, other: 900 },
};

// Geographic clusters in Kanyakumari district so each day feels realistic and minimizes crisscrossing
const DAY_CLUSTERS = [
  {
    theme: 'Southern Tip & Three-Sea Confluence',
    slugs: ['kanyakumari-beach', 'vivekananda-rock-memorial', 'thiruvalluvar-statue', 'vattakottai-fort'],
  },
  {
    theme: 'Royal Timber Heritage & Coastal Forts',
    slugs: ['thanumalayan-temple', 'udayagiri-fort', 'padmanabhapuram-palace', 'sothavilai-beach'],
  },
  {
    theme: 'Western Ghats Waterfalls & Aqueduct Valley',
    slugs: ['mathur-aqueduct', 'thirparappu-waterfalls', 'pechiparai-dam', 'chitharal-jain-monuments'],
  },
  {
    theme: 'Arabian Sea Cliffs & Herbal Ridges',
    slugs: ['maruthuva-malai', 'muttom-beach', 'sothavilai-beach', 'vattakottai-fort'],
  },
];

function computeBudgetEstimate({ durationDays, travellers, budgetTier, budgetCapINR }) {
  const tier = BUDGET_RATES_PER_PERSON_PER_DAY[budgetTier] || BUDGET_RATES_PER_PERSON_PER_DAY.moderate;
  const rooms = Math.max(1, Math.ceil(travellers / 2));

  let transport = Math.round(tier.transport * durationDays * (travellers > 4 ? 1.35 * 3 : Math.min(travellers, 2.2)));
  let food = Math.round(tier.food * durationDays * travellers);
  let accommodation = durationDays > 1 ? Math.round(tier.stay * (durationDays - 1) * rooms) : 0;
  let activities = Math.round(tier.activities * durationDays * travellers);
  let other = Math.round(tier.other * durationDays * travellers);

  let totalGroupINR = transport + food + accommodation + activities + other;

  // Gently scale assumptions if user entered a tight explicit budget cap
  let capNote = '';
  if (budgetCapINR && Number(budgetCapINR) > 0 && totalGroupINR > Number(budgetCapINR)) {
    capNote = `Note: Typical ${budgetTier} indicative estimates (₹${totalGroupINR.toLocaleString('en-IN')}) exceed your ₹${Number(budgetCapINR).toLocaleString('en-IN')} target. Consider shared local buses, homestays, or reducing paid transfers.`;
  }

  return {
    transport,
    food,
    accommodation,
    activities,
    other,
    totalGroupINR,
    perPersonINR: Math.round(totalGroupINR / Math.max(1, travellers)),
    disclaimer:
      capNote ||
      `Indicative ${budgetTier} estimates for ${travellers} traveller(s) over ${durationDays} day(s) (assumes ${rooms} twin-sharing room(s) for ${Math.max(0, durationDays - 1)} night(s)). Confirm live fares and tariffs locally.`,
  };
}

function buildRuleBasedItinerary(params, destinations) {
  const {
    startingLocation = 'Nagercoil',
    startDate = '',
    durationDays = 2,
    travellers = 2,
    budgetTier = 'moderate',
    budgetCapINR = null,
    travelStyle = 'balanced',
    interests = [],
  } = params;

  const daysCount = Math.min(Math.max(Number(durationDays) || 2, 1), 7);
  const groupSize = Math.min(Math.max(Number(travellers) || 2, 1), 30);
  const interestSet = new Set((interests || []).map((i) => String(i).toLowerCase()));

  const bySlug = new Map(destinations.map((d) => [d.slug, d]));

  // Score destinations based on user interests so ordering reflects preferences
  const scoreDest = (d) => {
    let score = d.featured ? 2 : 0;
    if (interestSet.has(d.primaryCategory)) score += 5;
    if (Array.isArray(d.categorySlugs)) {
      d.categorySlugs.forEach((c) => {
        if (interestSet.has(c)) score += 2;
      });
    }
    if (travelStyle === 'relaxed' && d.primaryCategory === 'beaches') score += 2;
    if (travelStyle === 'adventure' && ['adventure', 'waterfalls', 'nature'].includes(d.primaryCategory)) score += 3;
    if (travelStyle === 'heritage' && ['heritage', 'temples', 'culture'].includes(d.primaryCategory)) score += 3;
    return score;
  };

  const usedSlugs = new Set();
  const days = [];
  const slots = ['Morning', 'Afternoon', 'Evening'];

  for (let i = 0; i < daysCount; i++) {
    const cluster = DAY_CLUSTERS[i % DAY_CLUSTERS.length];
    const clusterCandidates = cluster.slugs
      .map((s) => bySlug.get(s))
      .filter((d) => d && !usedSlugs.has(d.slug));

    const fallbackPool = destinations
      .filter((d) => !usedSlugs.has(d.slug))
      .sort((a, b) => scoreDest(b) - scoreDest(a));

    const picked = [];
    for (const c of [...clusterCandidates, ...fallbackPool]) {
      if (picked.length >= 3) break;
      if (!picked.some((p) => p.slug === c.slug)) {
        picked.push(c);
        usedSlugs.add(c.slug);
      }
    }

    // If trip is long (>4 days), recycle scenic viewpoints gently for pacing
    while (picked.length < 3 && destinations.length > 0) {
      const candidate = destinations[(i * 3 + picked.length) % destinations.length];
      if (!picked.some((p) => p.slug === candidate.slug)) picked.push(candidate);
      else break;
    }

    const activities = picked.map((dest, idx) => ({
      slot: slots[idx],
      title: dest.name,
      destinationSlug: dest.slug,
      notes:
        idx === 0
          ? `Start early from ${startingLocation}. ${dest.subtitle || dest.summary}`
          : idx === 1
            ? `Midday exploration & local Nanjil Nadu lunch nearby. ${dest.travelInfo?.suggestedDuration || ''}`
            : `Wind down in softer light. ${dest.safetyTips?.[0] || 'Plan return before late evening.'}`,
      estimatedCostINR:
        dest.indicativeBudget?.minINR && dest.indicativeBudget?.maxINR
          ? Math.round(((dest.indicativeBudget.minINR + dest.indicativeBudget.maxINR) / 2) * groupSize)
          : 0,
      coordinates: dest.coordinates,
    }));

    days.push({
      dayNumber: i + 1,
      theme: i < DAY_CLUSTERS.length ? cluster.theme : `Slow Discovery Day ${i + 1}`,
      activities,
    });
  }

  const estimatedBudget = computeBudgetEstimate({
    durationDays: daysCount,
    travellers: groupSize,
    budgetTier,
    budgetCapINR,
  });

  const travelTips = [
    `Starting from ${startingLocation}: grouping southern coast spots and Western Ghats valley stops on separate days cuts backtracking.`,
    'Confirm Vivekananda Rock Memorial ferry operations and Padmanabhapuram Palace closure days locally before departure.',
    'Carry refillable water, sun protection, and footwear with strong grip for waterfalls, hill steps, and coastal rocks.',
    'Save district helplines (Police 100, Ambulance 108, Disaster Management 1077) offline before entering forested roads near Pechiparai.',
    'This itinerary was built with GUIDOO’s deterministic Kanyakumari rule-based planner (no paid AI API required). You can edit any slot before saving.',
  ];

  return {
    title: `${daysCount}-Day Kanyakumari ${travelStyle.charAt(0).toUpperCase() + travelStyle.slice(1)} Journey`,
    districtSlug: 'kanyakumari',
    startingLocation,
    startDate,
    durationDays: daysCount,
    travellers: groupSize,
    budgetTier,
    budgetCapINR: budgetCapINR ? Number(budgetCapINR) : null,
    travelStyle,
    interests: [...interestSet],
    generatedBy: 'rule-based-fallback',
    days,
    estimatedBudget,
    travelTips,
  };
}

/**
 * Generates a Kanyakumari itinerary using an optional server-side AI provider if configured.
 * Falls back cleanly and deterministically to the local rule-based engine when unconfigured or unavailable.
 */
export async function generateKanyakumariItinerary(params, destinations) {
  const aiConfigured =
    (env.aiProvider === 'openai' && Boolean(env.openaiApiKey)) ||
    (env.aiProvider === 'gemini' && Boolean(env.geminiApiKey));

  if (!aiConfigured) {
    return buildRuleBasedItinerary(params, destinations);
  }

  // Safe hook: never leak API keys; if external call fails or returns invalid JSON, fall back gracefully.
  try {
    const allowedSlugs = destinations.map((d) => `${d.slug} (${d.name}, ${d.primaryCategory})`).join('; ');
    const prompt = `Create a ${params.durationDays}-day Kanyakumari district ONLY itinerary JSON using only these destinations: ${allowedSlugs}. Travellers: ${params.travellers}, style: ${params.travelStyle}, budget: ${params.budgetTier}, interests: ${(params.interests || []).join(', ')}. Return JSON with keys title, days:[{dayNumber, theme, activities:[{slot, title, destinationSlug, notes, estimatedCostINR}]}], travelTips:[string]. Never invent opening hours or prices.`;

    if (env.aiProvider === 'gemini') {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${env.geminiApiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );
      if (!resp.ok) throw new Error('Gemini API request failed');
      const data = await resp.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = JSON.parse(text);
      const base = buildRuleBasedItinerary(params, destinations);
      const bySlug = new Map(destinations.map((d) => [d.slug, d]));
      return {
        ...base,
        title: parsed.title || base.title,
        generatedBy: 'ai-provider',
        days: (parsed.days || base.days).map((day, idx) => ({
          dayNumber: day.dayNumber || idx + 1,
          theme: day.theme || `Day ${idx + 1}`,
          activities: (day.activities || []).map((a) => ({
            slot: ['Morning', 'Afternoon', 'Evening'].includes(a.slot) ? a.slot : 'Morning',
            title: a.title,
            destinationSlug: bySlug.has(a.destinationSlug) ? a.destinationSlug : '',
            notes: a.notes || '',
            estimatedCostINR: Number(a.estimatedCostINR) || 0,
            coordinates: bySlug.get(a.destinationSlug)?.coordinates || null,
          })),
        })),
        travelTips: Array.isArray(parsed.travelTips) && parsed.travelTips.length ? parsed.travelTips : base.travelTips,
      };
    }
  } catch (err) {
    console.warn('[TripPlanner] AI provider unavailable, using rule-based fallback:', err.message);
  }

  return buildRuleBasedItinerary(params, destinations);
}

export { computeBudgetEstimate };
