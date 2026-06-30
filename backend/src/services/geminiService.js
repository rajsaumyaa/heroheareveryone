import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API client if API key is provided
let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  console.log('Gemini API client initialized successfully.');
} else {
  console.log('No GEMINI_API_KEY found. Falling back to local AI analysis rules.');
}

// Utility to convert file buffer to Generative Part
const fileToGenerativePart = (buffer, mimeType) => {
  return {
    inlineData: {
      data: buffer.toString('base64'),
      mimeType
    },
  };
};

// Keyword-based local fallback classifier
const analyzeLocally = (description) => {
  const desc = (description || '').toLowerCase();
  
  let category = 'Public Infrastructure Issues';
  let priority = 'Medium';
  let severity = 'Moderate';
  let department = 'Municipal Corporation';
  let summary = description || 'A community issue reported by a citizen.';

  if (desc.includes('pothole') || desc.includes('crater') || desc.includes('potholes')) {
    category = 'Potholes';
    priority = 'Medium';
    severity = 'Moderate';
    department = 'Road Maintenance';
    summary = 'Pothole detected on the road surface, posing a hazard to vehicles.';
  } else if (desc.includes('garbage') || desc.includes('trash') || desc.includes('waste') || desc.includes('litter') || desc.includes('refuse')) {
    category = 'Garbage';
    priority = 'Low';
    severity = 'Minor';
    department = 'Sanitation';
    summary = 'Accumulated garbage or waste requiring cleanup and disposal.';
  } else if (desc.includes('water leak') || desc.includes('leakage') || desc.includes('pipe burst') || desc.includes('burst pipe') || desc.includes('flooding water')) {
    category = 'Water Leakage';
    priority = 'High';
    severity = 'Severe';
    department = 'Water Department';
    summary = 'Active water leakage or burst water line causing resource loss and pooling.';
  } else if (desc.includes(' streetlight') || desc.includes('street light') || desc.includes('lamp post') || desc.includes('dark street') || desc.includes('light broken')) {
    category = 'Broken Streetlights';
    priority = 'Medium';
    severity = 'Moderate';
    department = 'Electricity Department';
    summary = 'Non-functional or broken streetlight causing dark spots and safety concerns.';
  } else if (desc.includes('road damage') || desc.includes('asphalt') || desc.includes('crack') || desc.includes('sinkhole')) {
    category = 'Road Damage';
    priority = 'Medium';
    severity = 'Moderate';
    department = 'Road Maintenance';
    summary = 'Damaged road surface requiring structural resurfacing or repairs.';
  } else if (desc.includes('dumping') || desc.includes('illegal dump') || desc.includes('debris') || desc.includes('construction waste')) {
    category = 'Illegal Dumping';
    priority = 'High';
    severity = 'Severe';
    department = 'Sanitation';
    summary = 'Illegal dumping of commercial or household waste in an unauthorized zone.';
  } else if (desc.includes('drain') || desc.includes('sewer') || desc.includes('clogged drain') || desc.includes('gutter')) {
    category = 'Drainage Problems';
    priority = 'High';
    severity = 'Severe';
    department = 'Water Department';
    summary = 'Clogged or overflowing storm drain preventing proper rainwater runoff.';
  } else if (desc.includes('traffic signal') || desc.includes('traffic light') || desc.includes('red light') || desc.includes('pedestrian signal')) {
    category = 'Traffic Signals';
    priority = 'High';
    severity = 'Severe';
    department = 'Electricity Department';
    summary = 'Malfunctioning traffic light or pedestrian signal causing intersection congestion.';
  } else if (desc.includes('tree') || desc.includes('branch') || desc.includes('fallen tree') || desc.includes('blocked road')) {
    category = 'Fallen Trees';
    priority = 'High';
    severity = 'Severe';
    department = 'Road Maintenance';
    summary = 'Fallen tree or large limb obstructing the roadway or public pathway.';
  } else if (desc.includes('bench') || desc.includes('sidewalk') || desc.includes('playground') || desc.includes('park') || desc.includes('infrastructure')) {
    category = 'Public Infrastructure Issues';
    priority = 'Low';
    severity = 'Minor';
    department = 'Municipal Corporation';
    summary = 'Damaged or deteriorated public infrastructure in need of repair.';
  }

  // Adjust priority based on emergency indicators
  if (desc.includes('danger') || desc.includes('hazard') || desc.includes('accident') || desc.includes('injury')) {
    priority = 'High';
    severity = 'Severe';
  }

  return {
    category,
    priority,
    severity,
    department,
    summary,
    confidence: 0.85
  };
};

/**
 * Send description and/or image to Gemini for categorization, priority, severity and department assignment.
 */
export const analyzeIssue = async (description, fileBuffer = null, mimeType = null) => {
  if (!genAI) {
    // Return mock prediction if no API key is set
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(analyzeLocally(description));
      }, 1000); // Simulate network latency
    });
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: 'application/json' }
    });

    const prompt = `
You are an expert AI civic assistant working for a smart municipal administration.
Analyze the following citizen report containing a text description and optionally an image of the issue.

Citizen Description: "${description || 'No description provided.'}"

Classify this report into the appropriate categories. Be professional and accurate.
You MUST respond with a valid JSON object matching this schema exactly:
{
  "category": "Potholes" | "Garbage" | "Water Leakage" | "Broken Streetlights" | "Road Damage" | "Illegal Dumping" | "Drainage Problems" | "Traffic Signals" | "Fallen Trees" | "Public Infrastructure Issues",
  "priority": "Low" | "Medium" | "High",
  "severity": "Minor" | "Moderate" | "Severe",
  "department": "Municipal Corporation" | "Water Department" | "Electricity Department" | "Road Maintenance" | "Sanitation",
  "summary": "A brief, clear, professional 1-sentence summary of the issue reported by the citizen.",
  "confidence": number // a float between 0.0 and 1.0 representing your classification confidence
}
`;

    const contents = [prompt];
    if (fileBuffer && mimeType) {
      const generativePart = fileToGenerativePart(fileBuffer, mimeType);
      contents.push(generativePart);
    }

    const result = await model.generateContent(contents);
    const textResponse = result.response.text();
    
    // Parse response
    const jsonOutput = JSON.parse(textResponse.trim());
    return jsonOutput;
  } catch (error) {
    console.error('Gemini API error, falling back to local analyzer:', error);
    return analyzeLocally(description);
  }
};
