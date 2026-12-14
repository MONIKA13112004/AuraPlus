import type {
  CustomerReview,
  GeneratedRoutine,
  IssueCategory,
  ReplyTone,
  ReviewAnalysis,
  RoutineProfile,
  SkinChatRecommendation,
  SupportTicket,
} from "../types.ts";

/**
 * Sample quick-test reviews covering English, Hinglish, and mixed-polarity feedback
 * for the Live AI Sandbox.
 */
export const SAMPLE_REVIEWS: Array<{
  label: string;
  productName: string;
  text: string;
}> = [
  {
    label: "Mixed Review (Humidity)",
    productName: "VitaC 15% Ferulic Morning Serum",
    text: "glow accha hai par humidity mein thoda sticky lagta hai",
  },
  {
    label: "Good Serum, Loose Cap",
    productName: "Lumina Niacinamide 10% Gel Serum",
    text: "Serum reduced my T-zone oil in 10 days, genuinely works! Lekin dropper cap loose tha aur box mein thoda leak ho gaya.",
  },
  {
    label: "Haircare Review",
    productName: "SilkRoot Peptide Scalp Tonic",
    text: "3 weeks use kiya hai, shower mein hair fall kaafi kam hua aur scalp bilkul greasy nahi lagta.",
  },
  {
    label: "Late Delivery",
    productName: "BarrierCloud Ceramide Milk",
    text: "Order stuck in transit for 9 days and support chat gave copy-paste answers. Still waiting for replacement.",
  },
];

/**
 * Initial seeded review feed representing the AuraPulse personal care portfolio.
 */
export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: "rev-101",
    customerHandle: "ananya.m_blr",
    productName: "VitaC 15% Ferulic Morning Serum",
    channel: "D2C Store",
    timestamp: "12 mins ago",
    rating: 4,
    reviewText: "glow accha hai par humidity mein thoda sticky lagta hai",
    analysis: {
      sentiment: "Neutral/Mixed",
      sentimentScore: 64,
      languageDetected: "Hinglish",
      primaryCategory: "Texture/Fragrance",
      secondaryCategories: ["Product Efficacy"],
      efficacyNote: "Customer reports visible brightening and healthy glow.",
      packagingOrDeliveryNote: "Feels slightly tacky in humid coastal/monsoon conditions.",
      keyPhrases: ["glow accha hai", "humidity mein sticky"],
      actionableFlag: true,
      recommendedAction:
        "Advise 2-drop damp-skin application or cross-sell HydraMist Weightless Gel Cream for humid weather.",
      summary: "Strong brightening efficacy, mild tackiness reported under high humidity.",
    },
  },
  {
    id: "rev-102",
    customerHandle: "rohan_k94",
    productName: "Lumina Niacinamide 10% Gel Serum",
    channel: "Marketplace",
    timestamp: "38 mins ago",
    rating: 5,
    reviewText:
      "Controlled afternoon shine within two weeks without peeling. Zero white cast under sunscreen.",
    analysis: {
      sentiment: "Positive",
      sentimentScore: 93,
      languageDetected: "English",
      primaryCategory: "Product Efficacy",
      secondaryCategories: ["Texture/Fragrance"],
      efficacyNote: "Noticeable sebum control in 14 days with clean layering.",
      packagingOrDeliveryNote: "None reported.",
      keyPhrases: ["controlled afternoon shine", "without peeling", "zero white cast"],
      actionableFlag: false,
      recommendedAction: "Tag as verified testimonial for oily-skin routine landing page.",
      summary: "High praise for oil control and lightweight layering compatibility.",
    },
  },
  {
    id: "rev-103",
    customerHandle: "meera.sharma",
    productName: "BarrierCloud Ceramide Milk",
    channel: "D2C Store",
    timestamp: "1 hr ago",
    rating: 3,
    reviewText:
      "Formula barrier repair ke liye amazing hai, redness calm ho gayi, but pump jammed after 5 uses.",
    analysis: {
      sentiment: "Neutral/Mixed",
      sentimentScore: 58,
      languageDetected: "Mixed Multilingual",
      primaryCategory: "Delivery/Packaging",
      secondaryCategories: ["Product Efficacy"],
      efficacyNote: "Strong barrier recovery and redness reduction confirmed.",
      packagingOrDeliveryNote: "Airless pump dispenser jammed after 5 days of use.",
      keyPhrases: ["barrier repair amazing", "redness calm", "pump jammed"],
      actionableFlag: true,
      recommendedAction:
        "Route pump batch #BC-412 to Packaging QA and dispatch free replacement cap/unit.",
      summary: "Formula loved for redness relief; hardware failure on airless pump actuator.",
    },
  },
  {
    id: "rev-104",
    customerHandle: "kabir_del",
    productName: "SunVeil Matte Fluid SPF 50 PA++++",
    channel: "App Review",
    timestamp: "2 hrs ago",
    rating: 5,
    reviewText:
      "Finally a sunscreen that doesn't sting eyes or turn grey on medium-deep skin tones. Reapplication is effortless.",
    analysis: {
      sentiment: "Positive",
      sentimentScore: 96,
      languageDetected: "English",
      primaryCategory: "Product Efficacy",
      secondaryCategories: ["Texture/Fragrance"],
      efficacyNote: "Zero eye sting, zero white cast on medium-deep tones, easy reapplication.",
      packagingOrDeliveryNote: "None reported.",
      keyPhrases: ["doesn't sting eyes", "no grey cast", "effortless reapplication"],
      actionableFlag: false,
      recommendedAction: "Feature quote in high-humidity sun protection campaign.",
      summary: "Enthusiastic endorsement of invisible finish and ocular comfort.",
    },
  },
  {
    id: "rev-105",
    customerHandle: "priya.nair",
    productName: "SilkRoot Peptide Scalp Tonic",
    channel: "Social DM",
    timestamp: "3 hrs ago",
    rating: 2,
    reviewText:
      "Bottle leaked inside the outer carton and half the tonic spilled. Haven't even been able to test the product properly.",
    analysis: {
      sentiment: "Negative",
      sentimentScore: 22,
      languageDetected: "English",
      primaryCategory: "Delivery/Packaging",
      secondaryCategories: ["Customer Support"],
      efficacyNote: "Not evaluated yet due to transit spillage.",
      packagingOrDeliveryNote: "Severe transit leakage; 50% product lost inside outer carton.",
      keyPhrases: ["bottle leaked", "half tonic spilled", "couldn't test"],
      actionableFlag: true,
      recommendedAction:
        "Trigger P1 Urgent replacement dispatch with induction-seal check on current lot.",
      summary: "Transit leak prevented product trial; requires immediate replacement and seal audit.",
    },
  },
  {
    id: "rev-106",
    customerHandle: "divya_pune",
    productName: "FrizzShield Argan & Keratin Leave-In",
    channel: "Marketplace",
    timestamp: "5 hrs ago",
    rating: 4,
    reviewText:
      "Monsoon frizz 80% control ho gaya hai, smell bhi subtle floral hai—not overpowering at all.",
    analysis: {
      sentiment: "Positive",
      sentimentScore: 88,
      languageDetected: "Hinglish",
      primaryCategory: "Texture/Fragrance",
      secondaryCategories: ["Product Efficacy"],
      efficacyNote: "Strong frizz control in monsoon humidity.",
      packagingOrDeliveryNote: "Subtle floral fragrance rated pleasant and non-irritating.",
      keyPhrases: ["monsoon frizz control", "subtle floral smell"],
      actionableFlag: false,
      recommendedAction: "Include in Monsoon Haircare bundle recommendations.",
      summary: "Positive Hinglish feedback highlighting monsoon frizz control and mild scent.",
    },
  },
];

/**
 * Initial Support Triage Inbox tickets.
 */
export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: "TKT-8921",
    orderId: "AP-40918",
    customerName: "Sneha Kulkarni",
    customerCity: "Mumbai",
    productName: "Clarify BHA 2% Pore Mist",
    channel: "WhatsApp",
    receivedAt: "9 mins ago",
    priority: "P1 Urgent",
    tags: ["Leaking Parcel", "Transit Damage", "Replacement Needed"],
    subject: "Broken spray nozzle & leaked bottle on arrival",
    message:
      "Hi team, aaj hi parcel receive hua aur box poora geela tha. BHA mist ka nozzle toota hua hai aur aadha liquid bahar gir gaya. Please jaldi replacement bhejiye!",
    sentimentLabel: "Negative",
    slaMinutesLeft: 21,
    status: "Open",
  },
  {
    id: "TKT-8919",
    orderId: "AP-40872",
    customerName: "Arjun Verma",
    customerCity: "Bengaluru",
    productName: "GlowPulse Alpha Arbutin 2% Drops",
    channel: "Email",
    receivedAt: "34 mins ago",
    priority: "P2 High",
    tags: ["Active Layering Query", "Irritation Risk", "Routine Guidance"],
    subject: "Can I layer Alpha Arbutin with my 2% BHA Mist at night?",
    message:
      "Hello, I just started using GlowPulse Alpha Arbutin along with Clarify BHA 2% Mist. My cheeks felt slightly warm yesterday—should I separate them into AM and PM?",
    sentimentLabel: "Neutral/Mixed",
    slaMinutesLeft: 75,
    status: "Open",
  },
  {
    id: "TKT-8914",
    orderId: "AP-40811",
    customerName: "Riya Malhotra",
    customerCity: "New Delhi",
    productName: "SunVeil Matte Fluid SPF 50 PA++++",
    channel: "Instagram DM",
    receivedAt: "1 hr ago",
    priority: "P1 Urgent",
    tags: ["Payment Deducted", "Order Confirmation Missing"],
    subject: "UPI debited twice, no order confirmation email",
    message:
      "My UPI payment of INR 1,198 went through twice for my sunscreen combo order 20 mins ago, but I only received one order ID. Need urgent refund check.",
    sentimentLabel: "Negative",
    slaMinutesLeft: 14,
    status: "Open",
  },
  {
    id: "TKT-8908",
    orderId: "AP-40755",
    customerName: "Vikramaditya Rao",
    customerCity: "Hyderabad",
    productName: "SilkRoot Peptide Scalp Tonic",
    channel: "Email",
    receivedAt: "3 hrs ago",
    priority: "P3 Normal",
    tags: ["Texture Feedback", "Usage Frequency"],
    subject: "Best time to apply Scalp Tonic before gym?",
    message:
      "Loving the non-greasy feel of the SilkRoot Tonic so far! Quick question: if I work out in the morning and wash my hair after, should I apply the tonic only at night?",
    sentimentLabel: "Positive",
    slaMinutesLeft: 210,
    status: "Open",
  },
];

/**
 * Deterministic Demo Mode Review Analyzer (simulates Gemini 4 Hydrogen structured JSON output).
 */
export function runDemoReviewAnalysis(reviewText: string): ReviewAnalysis {
  const lower = reviewText.toLowerCase();

  const hasHindiMarkers =
    /\b(hai|hain|mein|thoda|accha|achha|acha|kaafi|nahi|nhi|lekin|par|aur|bahut|lagta|lagti|bekar|bekaar|hua|hui|bilkul|aaj|geela|toota|gaya|rahi|raha)\b/.test(
      lower
    );
  const hasEnglishMarkers =
    /\b(the|and|with|but|for|glow|sticky|serum|pump|leak|box|delivery|skin|hair|good|bad|works|after|days|not|no)\b/.test(
      lower
    );

  const languageDetected: ReviewAnalysis["languageDetected"] =
    hasHindiMarkers && hasEnglishMarkers
      ? "Hinglish"
      : hasHindiMarkers
        ? "Hinglish"
        : "English";

  // Check negations before matching positive keywords so "not good" / "not working" aren't misread as positive
  const negationPhrases = [
    "not good",
    "not great",
    "not working",
    "didn't work",
    "did not work",
    "doesn't work",
    "does not work",
    "no glow",
    "no difference",
    "no change",
    "no result",
    "no results",
    "nahi hua",
    "nhi hua",
    "kam nahi",
    "accha nahi",
    "achha nahi",
    "acha nahi",
    "not worth",
    "waste of money",
  ].filter((p) => lower.includes(p));

  const scrubbedForPositive = negationPhrases.reduce(
    (acc, phrase) => acc.replaceAll(phrase, " "),
    lower
  );

  const positiveSignals = [
    "glow",
    "accha",
    "achha",
    "acha",
    "works",
    "worked",
    "amazing",
    "love",
    "loved",
    "good",
    "great",
    "kam hua",
    "reduced",
    "calm",
    "effortless",
    "subtle",
    "smooth",
    "soft",
    "best",
    "worth",
    "clear",
    "fresh",
    "helpful",
  ].filter((k) => scrubbedForPositive.includes(k));

  const negativeSignals = [
    ...negationPhrases,
    "sticky",
    "chipchip",
    "leak",
    "leaked",
    "spilled",
    "broken",
    "toota",
    "jammed",
    "stuck",
    "delay",
    "delayed",
    "late",
    "worst",
    "bekaar",
    "bekar",
    "burn",
    "burning",
    "rash",
    "pimple",
    "pimples",
    "breakout",
    "breakouts",
    "waiting",
    "copy-paste",
    "greasy",
    "oily",
    "heavy",
    "bad",
    "poor",
    "dryness",
  ].filter((k) => lower.includes(k));

  const isPackagingOrDelivery =
    /\b(leak|leaked|spilled|dropper|cap|pump|jammed|broken|toota|box|carton|parcel|transit|delivery|shipping|late|stuck)\b/.test(
      lower
    );
  const isSupport = /\b(support|refund|chat|reply|agent|response|ticket|copy-paste)\b/.test(
    lower
  );
  const isTexture =
    /\b(sticky|chipchip|greasy|heavy|smell|fragrance|scent|white cast|humidity|tacky|texture|absorbs)\b/.test(
      lower
    );

  let primaryCategory: IssueCategory = "Product Efficacy";
  if (isPackagingOrDelivery) primaryCategory = "Delivery/Packaging";
  else if (isSupport) primaryCategory = "Customer Support";
  else if (isTexture) primaryCategory = "Texture/Fragrance";

  let sentiment: ReviewAnalysis["sentiment"] = "Neutral/Mixed";
  let sentimentScore = 62;

  if (positiveSignals.length > 0 && negativeSignals.length === 0) {
    sentiment = "Positive";
    sentimentScore = Math.min(96, 84 + positiveSignals.length * 4);
  } else if (negativeSignals.length > 0 && positiveSignals.length === 0) {
    sentiment = "Negative";
    sentimentScore = Math.max(15, 36 - negativeSignals.length * 6);
  } else if (positiveSignals.length > 0 && negativeSignals.length > 0) {
    sentiment = "Neutral/Mixed";
    sentimentScore = 60;
  } else {
    sentiment = "Neutral/Mixed";
    sentimentScore = 55;
  }

  const secondaryCategories: string[] = [];
  if (primaryCategory !== "Product Efficacy" && (positiveSignals.length > 0 || negationPhrases.length > 0)) {
    secondaryCategories.push("Product Efficacy");
  }
  if (primaryCategory !== "Texture/Fragrance" && isTexture) {
    secondaryCategories.push("Texture/Fragrance");
  }
  if (primaryCategory !== "Delivery/Packaging" && isPackagingOrDelivery) {
    secondaryCategories.push("Delivery/Packaging");
  }

  const efficacyNote =
    positiveSignals.length > 0
      ? `Customer noted positive results (${positiveSignals.slice(0, 3).join(", ")}).`
      : negationPhrases.length > 0 || negativeSignals.some((s) => ["pimple", "pimples", "breakout", "breakouts", "burn", "burning", "rash"].includes(s))
        ? "Customer did not see the expected results or experienced skin/scalp discomfort."
        : isPackagingOrDelivery
          ? "Product results could not be fairly judged due to a packaging or delivery issue."
          : "Feedback did not mention strong results yet.";

  const packagingOrDeliveryNote = isPackagingOrDelivery
    ? "Packaging or delivery problem reported (leak, broken cap/pump, or transit delay) — separate from formula quality."
    : isTexture
      ? "Feel, stickiness, or scent feedback noted (such as humid-weather tackiness)."
      : "No packaging or delivery issues mentioned.";

  const actionableFlag = sentiment !== "Positive" || isPackagingOrDelivery || isTexture;

  let recommendedAction = "Save as a happy customer review for the product page.";
  if (isPackagingOrDelivery) {
    recommendedAction =
      "Check the batch packaging seal and send a quick free replacement to the customer.";
  } else if (isSupport) {
    recommendedAction =
      "Assign to a senior support specialist for a personal follow-up and quick resolution.";
  } else if (isTexture) {
    recommendedAction =
      "Suggest using 2 drops on damp skin in humid weather and share texture feedback with the product team.";
  } else if (sentiment === "Negative") {
    recommendedAction =
      "Reach out to ask how they are layering the product and offer a gentler alternative or refund.";
  }

  const keyPhrases = [...positiveSignals, ...negativeSignals].slice(0, 4);
  if (keyPhrases.length === 0) {
    keyPhrases.push(primaryCategory.toLowerCase());
  }

  const summary =
    sentiment === "Neutral/Mixed"
      ? `Mixed feedback (${languageDetected}): customer liked parts of the product while flagging ${primaryCategory.toLowerCase()}.`
      : sentiment === "Positive"
        ? `Happy ${languageDetected} review praising product results and feel.`
        : `Unhappy ${languageDetected} review focused on ${primaryCategory.toLowerCase()}.`;

  return {
    sentiment,
    sentimentScore,
    languageDetected,
    primaryCategory,
    secondaryCategories,
    efficacyNote,
    packagingOrDeliveryNote,
    keyPhrases,
    actionableFlag,
    recommendedAction,
    summary,
  };
}

/**
 * Deterministic Demo Mode Routine Generator tailored to AuraPulse's internal catalog.
 */
export function runDemoRoutineGenerator(profile: RoutineProfile): GeneratedRoutine {
  const isHairConcern =
    profile.primaryConcern === "Hair Fall & Frizz" ||
    profile.skinOrHairType.includes("Scalp") ||
    profile.skinOrHairType.includes("Hair");

  const isHumid = profile.climate === "Humid / Monsoon";
  const budget = profile.budgetInr;

  if (isHairConcern) {
    const amRoutine = [
      {
        step: 1,
        category: "Leave-In Shield",
        productName: "FrizzShield Argan & Keratin Leave-In",
        activeIngredient: "Hydrolyzed Keratin + Cold-Pressed Argan",
        usageNote: isHumid
          ? "Apply 1 pea-sized pump to damp mid-lengths to lock out monsoon humidity."
          : "Smooth 1-2 pumps through damp lengths before heat styling.",
        priceInr: 629,
      },
    ];

    const pmRoutine = [
      {
        step: 1,
        category: "Pre-Wash Exfoliant (2x/wk)",
        productName: "CleanScalp AHA/BHA Pre-Wash Exfoliant",
        activeIngredient: "5% Glycolic + 1% Salicylic Acid",
        usageNote: "Massage onto dry scalp 15 mins before shampooing twice weekly to clear buildup.",
        priceInr: 549,
      },
      {
        step: 2,
        category: "Nightly Density Serum",
        productName: "SilkRoot Peptide Scalp Tonic",
        activeIngredient: "3% Redensyl + Biotinyl Tripeptide-1",
        usageNote: "Apply 1 dropper along parting lines nightly; water-light, zero grease.",
        priceInr: 799,
      },
    ];

    const steps = [...amRoutine, ...pmRoutine];
    const keptPm = budget < 1500 ? [pmRoutine[1]] : pmRoutine;
    const total = [...amRoutine, ...keptPm].reduce((acc, s) => acc + s.priceInr, 0);

    return {
      amRoutine,
      pmRoutine: keptPm,
      totalEstimatedInr: total,
      climateAdjustment: isHumid
        ? "Humid / Monsoon tuning: Swapped heavy hair oils for water-based Peptide Tonic and micro-emulsion FrizzShield so roots stay breathable."
        : "Balanced humidity sealing on lengths while keeping follicular scalp barrier clear.",
      synergyAndConflictNotes: [
        {
          title: "Exfoliate Before Peptides",
          severity: "Synergy",
          detail:
            "Using CleanScalp AHA/BHA 2x weekly removes sebum plugs, improving SilkRoot Peptide Scalp Tonic absorption on clean wash nights.",
        },
        {
          title: "Avoid Leave-In on Scalp Roots",
          severity: "Caution",
          detail:
            "Keep FrizzShield strictly from ear-level down to ends so silicones/emollients do not weigh down fine roots.",
        },
        {
          title: "Monsoon Frizz Lock",
          severity: "Climate Tip",
          detail:
            "Apply leave-in while hair is still 70% wet to seal cuticles before environmental moisture swells the hair shaft.",
        },
      ],
    };
  }

  // Skincare routine builder
  const cleanser = {
    step: 1,
    category: "Cleanser",
    productName: "Gentle Reset Amino Cleanser",
    activeIngredient: "Sodium Cocoyl Glycinate + Betaine (pH 5.5)",
    usageNote: "Massage onto wet skin for 45 seconds AM & PM; non-stripping lather.",
    priceInr: 449,
  };

  const sunscreen = {
    step: 3,
    category: "Sun Protection",
    productName: "SunVeil Matte Fluid SPF 50 PA++++",
    activeIngredient: "New-Gen UV Filters + Ectoin",
    usageNote: isHumid
      ? "Two-finger rule every morning; sweat-resistant matte dry-down in 45 seconds."
      : "Two-finger rule over moisturizer; reapply every 3 hours outdoors.",
    priceInr: 599,
  };

  let amSerum = {
    step: 2,
    category: "Treatment Serum",
    productName: "Lumina Niacinamide 10% Gel Serum",
    activeIngredient: "10% Niacinamide + 1% Zinc PCA",
    usageNote: "Pat 2 drops onto damp skin before sunscreen to regulate sebum.",
    priceInr: 649,
  };

  let pmTreatment = {
    step: 2,
    category: "Targeted Active",
    productName: "Clarify BHA 2% Pore Mist",
    activeIngredient: "2% Encapsulated Salicylic Acid",
    usageNote: "Mist onto cotton pad or palm 3 nights/week to decongest pores.",
    priceInr: 599,
  };

  let pmMoisturizer = {
    step: 3,
    category: "Barrier Seal",
    productName: isHumid
      ? "HydraMist Weightless Gel Cream"
      : "BarrierCloud Ceramide Milk",
    activeIngredient: isHumid
      ? "5% Panthenol + Multi-MW Hyaluronic Acid"
      : "5-Ceramide Complex + Plant Squalane",
    usageNote: isHumid
      ? "Oil-free cooling gel lock that prevents overnight congestion in humid weather."
      : "Replenishes lipid barrier overnight without heaviness.",
    priceInr: isHumid ? 549 : 699,
  };

  if (profile.primaryConcern === "Dullness & Pigmentation") {
    amSerum = {
      step: 2,
      category: "Antioxidant Brightener",
      productName: "VitaC 15% Ferulic Morning Serum",
      activeIngredient: "15% L-Ascorbic Acid + 0.5% Ferulic Acid",
      usageNote: isHumid
        ? "Use strictly 2-3 drops on dry skin and wait 60s before SPF so it feels weightless in humidity."
        : "Apply 3 drops to boost radiance and neutralize UV free radicals under SPF.",
      priceInr: 849,
    };
    pmTreatment = {
      step: 2,
      category: "Pigment Corrector",
      productName: "GlowPulse Alpha Arbutin 2% Drops",
      activeIngredient: "2% Alpha Arbutin + Licorice Root",
      usageNote: "Apply nightly on uneven tone and post-acne marks.",
      priceInr: 699,
    };
  } else if (profile.primaryConcern === "Barrier Hydration") {
    amSerum = {
      step: 2,
      category: "Soothing Hydrator",
      productName: "HydraMist Weightless Gel Cream",
      activeIngredient: "5% Panthenol + Madecassoside",
      usageNote: "Layer a thin coat under SPF to lock hydration without grease.",
      priceInr: 549,
    };
    pmTreatment = {
      step: 2,
      category: "Barrier Treatment",
      productName: "Lumina Niacinamide 10% Gel Serum",
      activeIngredient: "10% Niacinamide + Ceramide Precursors",
      usageNote: "Boosts natural ceramide synthesis and calms sensitization.",
      priceInr: 649,
    };
    pmMoisturizer = {
      step: 3,
      category: "Lipid Recovery",
      productName: "BarrierCloud Ceramide Milk",
      activeIngredient: "5-Ceramide Complex + Squalane",
      usageNote: "Seal moisture at night to repair compromised skin barrier.",
      priceInr: 699,
    };
  }

  // Respect budget slider cleanly
  const amRoutine = [cleanser, amSerum, sunscreen];
  const pmRoutine =
    budget < 2000
      ? [{ ...cleanser, usageNote: "Reuse Gentle Reset Amino Cleanser at night." }, pmMoisturizer]
      : [
          { ...cleanser, usageNote: "Evening cleanse to remove SPF and urban particulates." },
          pmTreatment,
          pmMoisturizer,
        ];

  // Unique SKU sum (cleanser counted once!)
  const uniqueCost =
    cleanser.priceInr +
    amSerum.priceInr +
    sunscreen.priceInr +
    (budget < 2000 ? 0 : pmTreatment.priceInr) +
    pmMoisturizer.priceInr;

  return {
    amRoutine,
    pmRoutine,
    totalEstimatedInr: uniqueCost,
    climateAdjustment: isHumid
      ? "Humid / Monsoon tuning: Prioritized fluid gel vehicles and matte SPF; advised 2-drop dosing so serums absorb cleanly without stickiness."
      : profile.climate === "Dry / Air-Conditioned"
        ? "Dry / AC tuning: Reinforced evening barrier lipids to prevent transepidermal water loss."
        : "Balanced climate tuning: Even AM protection and PM targeted repair.",
    synergyAndConflictNotes: [
      {
        title: "Active Separation Protocol",
        severity: "Caution",
        detail:
          profile.primaryConcern === "Dullness & Pigmentation"
            ? "VitaC 15% (low-pH AM) and Alpha Arbutin 2% (PM) are split across morning and night to prevent pH clash and redness."
            : "Salicylic Acid (BHA 2%) is scheduled only 3 nights/week and separated from peak daytime UV exposure.",
      },
      {
        title: "Barrier + Active Buffering",
        severity: "Synergy",
        detail:
          "Niacinamide paired with Ceramides/Panthenol reduces irritation potential while accelerating tone & pore refinement.",
      },
      {
        title: "Humidity Layering Rule",
        severity: "Climate Tip",
        detail: isHumid
          ? "Wait 45-60 seconds between serum and SunVeil Matte Fluid SPF 50 so film-formers set cleanly without pilling."
          : "Apply moisturizer within 30 seconds of cleansing while skin is slightly dewy to trap hydration.",
      },
    ],
  };
}

/**
 * Deterministic Demo Mode Routine Follow-up Chat
 */
export function runDemoRoutineChat(
  question: string,
  profile: RoutineProfile,
  routineContext?: GeneratedRoutine
): string {
  const q = question.toLowerCase();
  const amNames = routineContext?.amRoutine.map((s) => s.productName) ?? [];
  const pmNames = routineContext?.pmRoutine.map((s) => s.productName) ?? [];
  const allNames = [...new Set([...amNames, ...pmNames])];

  if (q.includes("order") || q.includes("first") || q.includes("sequence") || q.includes("step")) {
    const amOrder = amNames.length ? amNames.join(" → ") : "Cleanser → Serum → Sunscreen";
    const pmOrder = pmNames.length ? pmNames.join(" → ") : "Cleanser → Treatment → Moisturizer";
    return `Follow thinnest-to-thickest order: in the morning apply ${amOrder}; at night apply ${pmOrder}. Wait about 45 seconds between serum and sunscreen so layers set cleanly.`;
  }

  if (q.includes("sunscreen") || q.includes("spf") || q.includes("indoor") || q.includes("reapply")) {
    return `Yes, apply SunVeil Matte Fluid SPF 50 every morning—even indoors—if you sit near windows or screens, as UVA rays pass through glass. Reapply every 3 hours when outdoors or sweating.`;
  }

  if (q.includes("wash") || q.includes("cleans") || q.includes("face wash") || q.includes("how many times")) {
    return `Cleanse twice a day (morning and night) with Gentle Reset Amino Cleanser for about 45 seconds. Washing more than twice daily can strip your barrier and trigger rebound oiliness.`;
  }

  if (q.includes("sticky") || q.includes("humid") || q.includes("oily") || q.includes("monsoon") || q.includes("greasy")) {
    return `In ${profile.climate} weather, use just 2 drops of serum on slightly damp skin and let it absorb for 45 seconds before applying SunVeil Matte Fluid SPF 50. Skipping heavy daytime creams prevents that sticky feel.`;
  }

  if (
    q.includes("vitamin c") ||
    q.includes("vitac") ||
    q.includes("bha") ||
    q.includes("acid") ||
    q.includes("arbutin") ||
    q.includes("niacinamide") ||
    q.includes("layer") ||
    q.includes("mix") ||
    q.includes("together")
  ) {
    if (q.includes("niacinamide") && (q.includes("vitamin c") || q.includes("vitac"))) {
      return `Modern stabilized VitaC 15% and Lumina Niacinamide 10% can be used in the same routine, though if your skin is sensitive, using VitaC 15% in the morning and Niacinamide at night gives the calmest results.`;
    }
    return `Keep VitaC 15% in your morning routine and Clarify BHA 2% Pore Mist strictly in your night routine (3 nights a week). Separating strong acids from morning antioxidants prevents redness and stinging.`;
  }

  if (q.includes("hair") || q.includes("scalp") || q.includes("gym") || q.includes("frizz") || q.includes("dandruff")) {
    return `Apply SilkRoot Peptide Scalp Tonic on a clean, dry scalp at night so sweat or morning hair washes don't rinse it away. Use FrizzShield Leave-In only on damp mid-lengths and ends—never on scalp roots.`;
  }

  if (q.includes("result") || q.includes("how long") || q.includes("days") || q.includes("week") || q.includes("time")) {
    return `Most users notice lighter oil control and calmer hydration within 7–10 days, while dark spots, pigmentation, and hair density improvements typically show clear progress in 4–6 weeks of consistent daily use.`;
  }

  if (q.includes("sensitive") || q.includes("red") || q.includes("burn") || q.includes("tingle") || q.includes("pimple") || q.includes("acne")) {
    return `Introduce one new treatment product every 4–5 days and patch-test behind your ear first. If you ever feel mild tingling, buffer your skin with BarrierCloud Ceramide Milk or HydraMist Gel Cream and pause exfoliants for 3 nights.`;
  }

  if (q.includes("budget") || q.includes("price") || q.includes("cheap") || q.includes("cost") || q.includes("trim")) {
    return `Your Gentle Reset Amino Cleanser works for both morning and night to save cost. To stay comfortably under ₹${profile.budgetInr.toLocaleString()}, start with Cleanser, one targeted serum, and SunVeil SPF 50 first, then add night treatments later.`;
  }

  const productList = allNames.length ? ` (${allNames.slice(0, 3).join(", ")})` : "";
  return `For your ${profile.skinOrHairType} profile targeting ${profile.primaryConcern} in ${profile.climate} conditions${productList}, stick to your morning protection and evening repair steps consistently, introducing one new product at a time so your skin adjusts comfortably.`;
}

/**
 * Ticket-specific Support Reply Drafter that directly answers each customer's message.
 */
export function runDemoSupportDraft(ticket: SupportTicket, tone: ReplyTone): string {
  const firstName = ticket.customerName.split(" ")[0];
  const msg = ticket.message.toLowerCase();

  const isLeakingOrBroken =
    ticket.tags.includes("Leaking Parcel") ||
    msg.includes("nozzle") ||
    msg.includes("toota") ||
    msg.includes("leak");

  const isDoublePayment =
    ticket.tags.includes("Payment Deducted") ||
    msg.includes("upi") ||
    msg.includes("debited twice");

  const isGymHairQuery =
    msg.includes("gym") ||
    msg.includes("work out") ||
    msg.includes("wash my hair") ||
    ticket.productName.includes("Scalp Tonic");

  const isLayeringQuery =
    msg.includes("layer") ||
    msg.includes("bha") ||
    msg.includes("alpha arbutin") ||
    msg.includes("warm");

  const isDelayOrMissing =
    msg.includes("delay") ||
    msg.includes("late") ||
    msg.includes("stuck") ||
    msg.includes("tracking") ||
    msg.includes("deliver") ||
    msg.includes("not received");

  const isReactionOrIrritation =
    msg.includes("rash") ||
    msg.includes("burn") ||
    msg.includes("itch") ||
    msg.includes("redness") ||
    msg.includes("pimple") ||
    msg.includes("allergy");

  const isRefundOrCancel =
    msg.includes("refund") || msg.includes("return") || msg.includes("cancel");

  if (tone === "Hinglish Friendly") {
    if (isLeakingOrBroken) {
      return `Hi ${firstName}, parcel leakage aur broken nozzle ke liye sach mein sorry! Aapke Order #${ticket.orderId} (${ticket.productName}) ke liye humne free priority replacement dispatch schedule kar diya hai—aapko 2 hours mein tracking link mil jayega. Purana bottle return karne ki zaroorat nahi hai.`;
    }
    if (isDoublePayment) {
      return `Hi ${firstName}, bilkul tension mat lijiye! Order #${ticket.orderId} ke double UPI debit ko humne urgent check par daal diya hai. Extra amount reverse hone ka confirmation aur reference number aapko next 2 hours mein email par mil jayega.`;
    }
    if (isReactionOrIrritation) {
      return `Hi ${firstName}, aapki skin safety sabse important hai! Please ${ticket.productName} use karna abhi stop kar dein aur thanda paani ya simple ceramide moisturizer lagayein. Hum aapke Order #${ticket.orderId} par full refund process kar rahe hain.`;
    }
    if (isDelayOrMissing) {
      return `Hi ${firstName}, Order #${ticket.orderId} ke delivery delay ke liye sorry! Humne courier partner se urgent priority update manga hai aur agar 24 hours mein movement nahi hoti toh hum naya parcel turant dispatch kar denge.`;
    }
    if (isRefundOrCancel) {
      return `Hi ${firstName}, bilkul—humne Order #${ticket.orderId} ke liye aapki refund/cancellation request mark kar di hai. Amount 3–5 working days mein aapke original payment mode mein credit ho jayega.`;
    }
    if (isGymHairQuery) {
      return `Hi ${firstName}! Bahut accha laga sunke ki aapko SilkRoot Tonic pasand aa raha hai. Agar aap morning workout ke baad hair wash karte hain, toh tonic sirf night mein clean dry scalp par lagana best rahega—isse product wash out nahi hoga aur poori raat absorb hoga!`;
    }
    if (isLayeringQuery) {
      return `Hi ${firstName}! Bilkul sahi poocha—agar cheeks thode warm feel hue toh GlowPulse Alpha Arbutin aur Clarify BHA Mist ko ek saath night mein mat lagaiye. Alpha Arbutin morning (SPF ke neeche) ya alternate nights mein use karein, aur BHA Mist sirf 2-3 nights a week rakhein.`;
    }
    return `Hi ${firstName}! Order #${ticket.orderId} (${ticket.productName}) ke baare mein message karne ke liye thank you. Humari team aapki request check kar rahi hai aur aapko jaldi hi clear update bhejegi!`;
  }

  if (tone === "Concise & Direct") {
    if (isLeakingOrBroken) {
      return `Hi ${firstName}, apologies for the broken nozzle on Order #${ticket.orderId} (${ticket.productName}). A free replacement is being dispatched today—no return of the damaged bottle is needed, and tracking will arrive within 2 hours.`;
    }
    if (isDoublePayment) {
      return `Hi ${firstName}, we have flagged the duplicate UPI debit on Order #${ticket.orderId} as urgent. Our billing team is reconciling the extra transaction and will email your refund reference within 2 hours.`;
    }
    if (isReactionOrIrritation) {
      return `Hi ${firstName}, please discontinue ${ticket.productName} immediately and keep your routine to a gentle cleanser and moisturizer. We are issuing a full refund for Order #${ticket.orderId} right away.`;
    }
    if (isDelayOrMissing) {
      return `Hi ${firstName}, sorry for the shipping delay on Order #${ticket.orderId}. We have escalated tracking with our courier partner and will dispatch a free backup shipment if there is no scan within 24 hours.`;
    }
    if (isRefundOrCancel) {
      return `Hi ${firstName}, your refund request for Order #${ticket.orderId} (${ticket.productName}) has been initiated. Funds will reflect in your original payment account within 3–5 business days.`;
    }
    if (isGymHairQuery) {
      return `Hi ${firstName}, glad you are enjoying SilkRoot Scalp Tonic! Since you wash your hair after morning workouts, apply the tonic once nightly onto a clean, dry scalp so it absorbs overnight without getting rinsed away.`;
    }
    if (isLayeringQuery) {
      return `Hi ${firstName}, yes—please separate them. Use GlowPulse Alpha Arbutin in the morning (before sunscreen) and Clarify BHA 2% Mist 2–3 nights a week in the evening so your cheeks stay calm without warmth or irritation.`;
    }
    return `Hi ${firstName}, thanks for reaching out regarding Order #${ticket.orderId}. We have reviewed your message and are sharing your resolution update shortly.`;
  }

  // Warm & Empathetic
  if (isLeakingOrBroken) {
    return `Hi ${firstName}, I am truly sorry your ${ticket.productName} arrived with a broken spray nozzle and leaked inside the box—that is never the experience we want for you. I have already arranged a complimentary priority replacement for Order #${ticket.orderId}, and you do not need to return the damaged bottle. You will receive your new tracking link within 2 hours.`;
  }
  if (isDoublePayment) {
    return `Hi ${firstName}, thank you for letting us know right away—I completely understand how worrying a double UPI charge is. I have escalated Order #${ticket.orderId} directly to our billing team to verify the extra transaction and initiate an immediate refund reversal. You will receive a confirmation email with your refund reference shortly.`;
  }
  if (isReactionOrIrritation) {
    return `Hi ${firstName}, thank you for letting us know right away—your comfort and skin safety always come first. Please stop using ${ticket.productName} immediately and stick to plain water and a gentle moisturizer until your skin settles. I am processing a full no-questions-asked refund for Order #${ticket.orderId} right now.`;
  }
  if (isDelayOrMissing) {
    return `Hi ${firstName}, I am so sorry Order #${ticket.orderId} (${ticket.productName}) has been delayed in transit—waiting on an order is frustrating. I have raised an urgent check with our delivery partner right now, and if your tracking does not update within 24 hours, I will ship a fresh replacement at no extra cost.`;
  }
  if (isRefundOrCancel) {
    return `Hi ${firstName}, of course—I have processed the cancellation/refund request for your ${ticket.productName} on Order #${ticket.orderId}. You will receive a confirmation email shortly, and the refund will credit back within 3–5 business days.`;
  }
  if (isGymHairQuery) {
    return `Hi ${firstName}, so glad to hear you are loving the lightweight feel of SilkRoot Peptide Scalp Tonic! Because you wash your hair after morning workouts, applying it once every night onto a clean, dry scalp is ideal—it gives the peptides a full 7–8 hours to absorb without getting washed off.`;
  }
  if (isLayeringQuery) {
    return `Hi ${firstName}, great question and good instinct pausing when your cheeks felt warm! Yes, separating them works much better: use GlowPulse Alpha Arbutin in the morning under sunscreen, and keep Clarify BHA 2% Mist for 2–3 nights a week on its own so your skin stays calm and comfortable.`;
  }
  return `Hi ${firstName}, thank you so much for writing in about ${ticket.productName} (Order #${ticket.orderId})! We are looking into your message right away and will make sure everything is sorted smoothly for you.`;
}

/**
 * Auto-classifies any new customer message added in Support Inbox.
 */
export function createTicketFromMessage(input: {
  customerName: string;
  productName: string;
  message: string;
  channel: SupportTicket["channel"];
}): SupportTicket {
  const lower = input.message.toLowerCase();
  const tags: string[] = [];
  let priority: SupportTicket["priority"] = "P3 Normal";
  let slaMinutesLeft = 180;
  let sentimentLabel: SupportTicket["sentimentLabel"] = "Neutral/Mixed";

  if (/\b(leak|broken|toota|damaged|spilled)\b/.test(lower)) {
    tags.push("Leaking Parcel", "Replacement Needed");
    priority = "P1 Urgent";
    slaMinutesLeft = 20;
    sentimentLabel = "Negative";
  }
  if (/\b(upi|double|debited|charged twice|payment)\b/.test(lower)) {
    tags.push("Payment Deducted", "Billing Check");
    priority = "P1 Urgent";
    slaMinutesLeft = 15;
    sentimentLabel = "Negative";
  }
  if (/\b(rash|burn|allergy|itch|redness)\b/.test(lower)) {
    tags.push("Skin Sensitivity", "Refund Priority");
    priority = "P1 Urgent";
    slaMinutesLeft = 15;
    sentimentLabel = "Negative";
  }
  if (/\b(late|delay|delayed|stuck|tracking|not received)\b/.test(lower)) {
    tags.push("Delivery Delay", "Courier Follow-up");
    if (priority === "P3 Normal") {
      priority = "P2 High";
      slaMinutesLeft = 60;
    }
    sentimentLabel = "Negative";
  }
  if (/\b(refund|return|cancel)\b/.test(lower)) {
    tags.push("Refund Request");
    if (priority === "P3 Normal") {
      priority = "P2 High";
      slaMinutesLeft = 60;
    }
  }
  if (/\b(layer|use|how to|gym|morning|night|routine|sticky)\b/.test(lower)) {
    tags.push("Usage Question");
  }
  if (tags.length === 0) {
    tags.push("General Question");
  }

  const ticketNumber = Math.floor(8930 + Math.random() * 900);
  const orderNumber = Math.floor(41000 + Math.random() * 8000);
  const cleanSubject =
    input.message.length > 52 ? `${input.message.slice(0, 52).trim()}...` : input.message;

  const ticket: SupportTicket = {
    id: `TKT-${ticketNumber}`,
    orderId: `AP-${orderNumber}`,
    customerName: input.customerName.trim() || "Customer",
    customerCity: "India",
    productName: input.productName,
    channel: input.channel,
    receivedAt: "Just now",
    priority,
    tags: tags.slice(0, 3),
    subject: cleanSubject,
    message: input.message.trim(),
    sentimentLabel,
    slaMinutesLeft,
    status: "Draft Ready",
  };

  ticket.draftedReply = runDemoSupportDraft(ticket, "Warm & Empathetic");
  return ticket;
}

/**
 * Smart Demo Skin & Hair Chatbot Engine (text + photo aware fallback).
 */
export function runDemoSkinAdvisorChat(
  message: string,
  hasImage: boolean
): SkinChatRecommendation {
  const lower = message.toLowerCase();
  const isHinglish =
    /\b(hai|hain|mera|meri|mere|mein|aur|bohot|bahut|thoda|zyada|kam|lagta|lagti|baal|chehra|daag|rukhapan|garmi|chipchip|batao|bataiye|suggest|karo|karein|chahiye)\b/.test(
      lower
    );

  const photoPrefix = hasImage
    ? isHinglish
      ? "Aapki uploaded photo aur batayi hui problem dekhkar, "
      : "Based on the photo you shared and your concern, "
    : "";

  // 1. Hair fall, scalp, frizz
  if (
    /\b(hair|scalp|frizz|baal|jhad|hairfall|hair fall|dandruff|dry ends|split)\b/.test(
      lower
    )
  ) {
    if (lower.includes("frizz") || lower.includes("dry") || lower.includes("rough")) {
      return {
        reply: isHinglish
          ? `${photoPrefix}humidity aur roughness ki wajah se hair cuticles open lag rahe hain. Roots ke liye lightweight peptide tonic aur lengths par leave-in frizz shield use karna best rahega—bilkul chipchip nahi lagega.`
          : `${photoPrefix}controlling frizz without weighing down your hair is key. Pairing a lightweight nightly peptide tonic for roots with a humidity-sealing leave-in on damp lengths keeps hair smooth and strong.`,
        detectedConcerns: ["Monsoon Frizz", "Root Density Support"],
        recommendedProductNames: [
          "FrizzShield Argan & Keratin Leave-In",
          "SilkRoot Peptide Scalp Tonic",
          "CleanScalp AHA/BHA Pre-Wash Exfoliant",
        ],
        usageTip: isHinglish
          ? "Leave-in sirf damp lengths par lagayein aur SilkRoot Tonic raat ko clean scalp par."
          : "Apply FrizzShield only from mid-lengths to ends on damp hair, and massage SilkRoot Tonic onto the scalp at night.",
      };
    }

    return {
      reply: isHinglish
        ? `${photoPrefix}hair fall kam karne aur roots ko strong banane ke liye scalp buildup clean rakhna aur nightly peptide serum lagana sabse effective rahega. Ye dono bilkul oil-free aur non-greasy hain.`
        : `${photoPrefix}clearing follicle buildup twice a week and feeding roots with a water-light peptide tonic nightly helps reduce shedding without leaving your scalp greasy.`,
      detectedConcerns: ["Hair Fall", "Scalp Buildup"],
      recommendedProductNames: [
        "SilkRoot Peptide Scalp Tonic",
        "CleanScalp AHA/BHA Pre-Wash Exfoliant",
        "FrizzShield Argan & Keratin Leave-In",
      ],
      usageTip: isHinglish
        ? "CleanScalp wash se 15 min pehle 2x/week lagayein, aur SilkRoot Tonic roz raat ko."
        : "Use CleanScalp 15 mins before shampoo twice weekly, and apply 1 dropper of SilkRoot Tonic every night.",
    };
  }

  // 2. Acne, oily T-zone, clogged pores, pimples
  if (
    /\b(acne|pimple|pimples|breakout|blackhead|pores|oily|oil|shine|sebum|dane|daane|chipchip)\b/.test(
      lower
    )
  ) {
    return {
      reply: isHinglish
        ? `${photoPrefix}extra oil aur clogged pores control karne ke liye gentle pH-balanced cleanser ke saath Niacinamide 10% aur BHA Pore Mist sabse accha combination hai. Day time mein matte fluid sunscreen lagana mat bhooliye.`
        : `${photoPrefix}balancing excess oil without stripping your skin barrier will calm breakouts fastest. Pairing 10% Niacinamide during the day with gentle BHA exfoliation 3 nights a week keeps pores clear.`,
      detectedConcerns: ["Excess Oil", "Clogged Pores & Breakouts"],
      recommendedProductNames: [
        "Lumina Niacinamide 10% Gel Serum",
        "Clarify BHA 2% Pore Mist",
        "SunVeil Matte Fluid SPF 50 PA++++",
      ],
      usageTip: isHinglish
        ? "Subah Niacinamide + SunVeil SPF lagayein, aur raat ko haftay mein 3 baar BHA Mist use karein."
        : "Apply Lumina Niacinamide before SunVeil SPF every morning, and use Clarify BHA Mist 3 nights a week.",
    };
  }

  // 3. Dark spots, pigmentation, dullness, uneven tone, tanning
  if (
    /\b(spot|spots|dark|pigment|pigmentation|dull|tan|tanning|glow|mark|marks|daag|dhabbe|uneven)\b/.test(
      lower
    )
  ) {
    return {
      reply: isHinglish
        ? `${photoPrefix}dullness aur dark spots ko fade karne ke liye morning mein Vitamin C 15% + SunVeil SPF 50 lagayein, aur night mein Alpha Arbutin 2% Drops use karein. Isse skin bright hogi aur naye spots nahi banenge.`
        : `${photoPrefix}fading dark spots safely works best when you protect skin with Vitamin C + SPF 50 by day and target post-blemish marks with Alpha Arbutin 2% at night.`,
      detectedConcerns: ["Dark Spots & Marks", "Dull Skin Tone"],
      recommendedProductNames: [
        "VitaC 15% Ferulic Morning Serum",
        "GlowPulse Alpha Arbutin 2% Drops",
        "SunVeil Matte Fluid SPF 50 PA++++",
      ],
      usageTip: isHinglish
        ? "Subah 2–3 drops VitaC ke baad SunVeil SPF lagayein; Alpha Arbutin sirf raat ko rakhein."
        : "Layer 2–3 drops of VitaC under SunVeil SPF every morning, and apply GlowPulse Alpha Arbutin at night.",
    };
  }

  // 4. Dryness, redness, sensitivity, barrier damage
  if (
    /\b(dry|flaky|red|redness|itch|sensitive|burn|stinging|barrier|tight|rukhapan|jalan)\b/.test(
      lower
    )
  ) {
    return {
      reply: isHinglish
        ? `${photoPrefix}aapki skin barrier ko calm aur deeply hydrate karne ki zaroorat hai. Abhi strong acids avoid karein aur amino cleanser ke baad Ceramide Milk lagayein taaki redness aur dryness jaldi theek ho.`
        : `${photoPrefix}your skin barrier needs gentle lipid repair and soothing hydration right now. Skip harsh exfoliants for a week and layer a gentle amino cleanser with our 5-Ceramide Milk and HydraMist Gel.`,
      detectedConcerns: ["Sensitivity & Redness", "Dryness / Barrier Repair"],
      recommendedProductNames: [
        "Gentle Reset Amino Cleanser",
        "BarrierCloud Ceramide Milk",
        "HydraMist Weightless Gel Cream",
      ],
      usageTip: isHinglish
        ? "Face wash ke turant baad halke geele chehre par BarrierCloud Ceramide Milk lagayein."
        : "Smooth BarrierCloud Ceramide Milk onto slightly damp skin right after cleansing morning and night.",
    };
  }

  // Default balanced recommendation (also great when user uploads a photo with minimal text)
  return {
    reply: isHinglish
      ? `${photoPrefix}ek balanced daily routine ke liye skin ko gentle cleanse karke lightweight serum aur zero-white-cast sunscreen se protect karna best rehta hai. Ye teen products har weather mein bina stickiness ke suit karte hain.`
      : `${photoPrefix}a clean, humidity-friendly 3-step routine covers hydration, oil & tone balance, and daily UV protection without feeling heavy.`,
    detectedConcerns: [
      hasImage ? "Visual Skin Assessment" : "Daily Glow & Protection",
      "Humidity Balance",
    ],
    recommendedProductNames: [
      "Gentle Reset Amino Cleanser",
      "Lumina Niacinamide 10% Gel Serum",
      "SunVeil Matte Fluid SPF 50 PA++++",
    ],
    usageTip: isHinglish
      ? "Subah Cleanser -> Lumina Niacinamide -> SunVeil SPF lagayein, aur raat ko sirf Cleanser + Hydrator."
      : "Cleanse gently, pat 2 drops of Lumina Niacinamide onto damp skin, and finish with SunVeil SPF 50.",
  };
}
