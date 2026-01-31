import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Agent data
const agents = [
  {
    id: 1,
    name: "CodeMaster Pro",
    category: "Development",
    description: "Expert coding assistant specializing in full-stack development, code reviews, and debugging. Supports 50+ programming languages.",
    rating: 4.9,
    reviews: 2847,
    price: 29,
    priceUnit: "month",
    features: ["Code generation", "Bug fixing", "Code review", "Documentation", "Testing"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=codemaster&backgroundColor=4f46e5",
    popular: true
  },
  {
    id: 2,
    name: "DataWiz Analytics",
    category: "Data Science",
    description: "Advanced data analysis agent capable of processing large datasets, creating visualizations, and generating insights.",
    rating: 4.8,
    reviews: 1923,
    price: 49,
    priceUnit: "month",
    features: ["Data analysis", "Visualization", "ML models", "Reports", "Predictions"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=datawiz&backgroundColor=059669",
    popular: true
  },
  {
    id: 3,
    name: "ContentCraft AI",
    category: "Content Creation",
    description: "Creative writing assistant for blogs, marketing copy, social media, and more. SEO-optimized content generation.",
    rating: 4.7,
    reviews: 3156,
    price: 19,
    priceUnit: "month",
    features: ["Blog writing", "SEO content", "Social media", "Email copy", "Ad copy"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=content&backgroundColor=dc2626",
    popular: false
  },
  {
    id: 4,
    name: "SupportHero 24/7",
    category: "Customer Support",
    description: "Intelligent customer service agent that handles inquiries, tickets, and provides instant support around the clock.",
    rating: 4.6,
    reviews: 4521,
    price: 39,
    priceUnit: "month",
    features: ["24/7 support", "Ticket management", "Live chat", "FAQ handling", "Escalation"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=support&backgroundColor=f59e0b",
    popular: true
  },
  {
    id: 5,
    name: "ResearchBot Elite",
    category: "Research",
    description: "Deep research assistant that scours the web, analyzes papers, and compiles comprehensive reports on any topic.",
    rating: 4.8,
    reviews: 1287,
    price: 59,
    priceUnit: "month",
    features: ["Web research", "Paper analysis", "Report generation", "Fact checking", "Citations"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=research&backgroundColor=7c3aed",
    popular: false
  },
  {
    id: 6,
    name: "DesignGenius",
    category: "Design",
    description: "AI-powered design assistant for UI/UX mockups, graphics, and creative visual content generation.",
    rating: 4.5,
    reviews: 892,
    price: 35,
    priceUnit: "month",
    features: ["UI mockups", "Graphics", "Brand assets", "Prototypes", "Design systems"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=design&backgroundColor=ec4899",
    popular: false
  },
  {
    id: 7,
    name: "LegalEagle AI",
    category: "Legal",
    description: "Legal document assistant for contract review, compliance checking, and legal research. Not a substitute for legal advice.",
    rating: 4.7,
    reviews: 654,
    price: 79,
    priceUnit: "month",
    features: ["Contract review", "Compliance", "Legal research", "Document drafting", "Risk analysis"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=legal&backgroundColor=1e40af",
    popular: false
  },
  {
    id: 8,
    name: "FinanceBot Pro",
    category: "Finance",
    description: "Financial analysis agent for budgeting, forecasting, investment analysis, and financial reporting.",
    rating: 4.6,
    reviews: 1102,
    price: 69,
    priceUnit: "month",
    features: ["Budgeting", "Forecasting", "Investment analysis", "Reports", "Tax prep"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=finance&backgroundColor=065f46",
    popular: false
  },
  {
    id: 9,
    name: "TranslateMaster",
    category: "Translation",
    description: "Multi-language translation agent supporting 100+ languages with context-aware, natural translations.",
    rating: 4.8,
    reviews: 2341,
    price: 25,
    priceUnit: "month",
    features: ["100+ languages", "Context-aware", "Document translation", "Real-time", "Localization"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=translate&backgroundColor=0891b2",
    popular: true
  },
  {
    id: 10,
    name: "ProjectPilot",
    category: "Project Management",
    description: "Smart project management assistant for task tracking, team coordination, and deadline management.",
    rating: 4.5,
    reviews: 876,
    price: 45,
    priceUnit: "month",
    features: ["Task tracking", "Team coordination", "Scheduling", "Progress reports", "Resource allocation"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=project&backgroundColor=be123c",
    popular: false
  },
  {
    id: 11,
    name: "SEO Optimizer",
    category: "Marketing",
    description: "Search engine optimization agent that analyzes websites, suggests improvements, and tracks rankings.",
    rating: 4.7,
    reviews: 1567,
    price: 55,
    priceUnit: "month",
    features: ["Site audits", "Keyword research", "Rank tracking", "Competitor analysis", "Link building"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=seo&backgroundColor=4338ca",
    popular: false
  },
  {
    id: 12,
    name: "SecurityGuard AI",
    category: "Security",
    description: "Cybersecurity assistant for vulnerability scanning, threat detection, and security best practices.",
    rating: 4.9,
    reviews: 743,
    price: 89,
    priceUnit: "month",
    features: ["Vulnerability scanning", "Threat detection", "Security audits", "Compliance", "Incident response"],
    image: "https://api.dicebear.com/7.x/bottts/svg?seed=security&backgroundColor=991b1b",
    popular: true
  }
];

// Cart storage (in-memory for demo)
let cart = [];

// Investments storage (in-memory for demo)
let investments = [];

// Get all agents
app.get('/api/agents', (req, res) => {
  const { category, search, sort } = req.query;
  let filtered = [...agents];

  if (category && category !== 'All') {
    filtered = filtered.filter(a => a.category === category);
  }

  if (search) {
    const searchLower = search.toLowerCase();
    filtered = filtered.filter(a =>
      a.name.toLowerCase().includes(searchLower) ||
      a.description.toLowerCase().includes(searchLower) ||
      a.category.toLowerCase().includes(searchLower)
    );
  }

  if (sort === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sort === 'popular') {
    filtered.sort((a, b) => b.reviews - a.reviews);
  }

  res.json(filtered);
});

// Get single agent
app.get('/api/agents/:id', (req, res) => {
  const agent = agents.find(a => a.id === parseInt(req.params.id));
  if (agent) {
    res.json(agent);
  } else {
    res.status(404).json({ error: 'Agent not found' });
  }
});

// Get categories
app.get('/api/categories', (req, res) => {
  const categories = ['All', ...new Set(agents.map(a => a.category))];
  res.json(categories);
});

// Cart endpoints
app.get('/api/cart', (req, res) => {
  res.json(cart);
});

app.post('/api/cart', (req, res) => {
  const { agentId } = req.body;
  const agent = agents.find(a => a.id === agentId);
  if (agent && !cart.find(c => c.id === agentId)) {
    cart.push(agent);
  }
  res.json(cart);
});

app.delete('/api/cart/:id', (req, res) => {
  cart = cart.filter(c => c.id !== parseInt(req.params.id));
  res.json(cart);
});

app.post('/api/checkout', (req, res) => {
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const order = {
    id: Date.now(),
    items: [...cart],
    total,
    date: new Date().toISOString()
  };
  cart = [];
  res.json({ success: true, order });
});

// Investment endpoints
app.get('/api/investments', (req, res) => {
  // Calculate current values with simulated growth based on agent rating
  const investmentsWithValue = investments.map(inv => {
    const agent = agents.find(a => a.id === inv.agentId);
    const returnRate = agent ? agent.rating * 0.03 : 0.1; // 3% per rating point
    const daysSinceInvestment = (Date.now() - inv.investedAt) / (1000 * 60 * 60 * 24);
    const growth = 1 + (returnRate * daysSinceInvestment / 365);
    return {
      ...inv,
      currentValue: Math.round(inv.amount * growth * 100) / 100
    };
  });
  res.json(investmentsWithValue);
});

app.post('/api/investments', (req, res) => {
  const { agentId, amount } = req.body;
  const agent = agents.find(a => a.id === agentId);

  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid investment amount' });
  }

  // Check if already invested in this agent
  const existingInvestment = investments.find(i => i.agentId === agentId);

  if (existingInvestment) {
    // Add to existing investment
    existingInvestment.amount += amount;
  } else {
    // Create new investment
    investments.push({
      agentId,
      amount,
      investedAt: Date.now()
    });
  }

  // Return updated investments with current values
  const investmentsWithValue = investments.map(inv => {
    const ag = agents.find(a => a.id === inv.agentId);
    const returnRate = ag ? ag.rating * 0.03 : 0.1;
    const daysSinceInvestment = (Date.now() - inv.investedAt) / (1000 * 60 * 60 * 24);
    // Add a small immediate bonus to show growth
    const growth = 1 + (returnRate * (daysSinceInvestment + 30) / 365);
    return {
      ...inv,
      currentValue: Math.round(inv.amount * growth * 100) / 100
    };
  });

  res.json({ success: true, investments: investmentsWithValue });
});

app.delete('/api/investments/:agentId', (req, res) => {
  const agentId = parseInt(req.params.agentId);
  investments = investments.filter(i => i.agentId !== agentId);
  res.json({ success: true, investments });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
