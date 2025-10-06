const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Demo data for immediate functionality
const demoUsers = {
  '1': { id: '1', email: 'demo@toolverse.com', name: 'Demo User' },
  '2': { id: '2', email: 'user@toolverse.com', name: 'Test User' }
};

const demoProjects = [
  { id: '1', user_id: '1', name: 'Website Redesign', status: 'in_progress', updated_at: new Date() },
  { id: '2', user_id: '1', name: 'Mobile App', status: 'pending', updated_at: new Date() },
  { id: '3', user_id: '1', name: 'Brand Identity', status: 'completed', updated_at: new Date() }
];

const demoClients = [
  { id: '1', user_id: '1', name: 'Acme Corp', inquiry_status: 'new', inquiry_date: new Date() },
  { id: '2', user_id: '1', name: 'Tech Startup', inquiry_status: 'contacted', inquiry_date: new Date() }
];

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:8080'],
  credentials: true
}));
app.use(express.json());

// Simple auth middleware for demo
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  // For demo purposes, accept any token and use demo user
  req.user = demoUsers['1']; // Default to demo user
  next();
};

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Simple ToolVerse Backend'
  });
});

// Dashboard greeting endpoint
app.get('/api/dashboard/greeting', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Demo settings
    const settings = {
      greeting_enabled: true,
      show_productivity: true,
      show_projects: true,
      show_clients: true,
      timezone: 'UTC',
      preferred_name: null
    };

    // Demo projects
    const projects = demoProjects.filter(p => p.user_id === userId);

    // Demo clients
    const clients = demoClients.filter(c => c.user_id === userId);

    // Calculate summary stats
    const summary = {
      pending_projects: projects?.filter(p => p.status === 'pending').length || 0,
      new_client_inquiries: clients?.filter(c => c.inquiry_status === 'new').length || 0,
      monthly_productivity_percentage: 0,
      total_projects: projects?.length || 0,
      total_clients: clients?.length || 0,
      completed_projects_this_month: projects?.filter(p => p.status === 'completed').length || 0
    };

    // Generate time-based greeting
    const now = new Date();
    const hour = now.getHours();
    let timeOfDay;
    
    if (hour < 12) {
      timeOfDay = 'morning';
    } else if (hour < 17) {
      timeOfDay = 'afternoon';
    } else {
      timeOfDay = 'evening';
    }

    // Determine display name
    const displayName = settings?.preferred_name || 
                       req.user?.user_metadata?.full_name || 
                       req.user?.email?.split('@')[0] || 'User';

    // Build response
    const greetingData = {
      user: {
        displayName,
        email: req.user?.email || '',
        settings: {
          greetingEnabled: settings?.greeting_enabled ?? true,
          showProductivity: settings?.show_productivity ?? true,
          showProjects: settings?.show_projects ?? true,
          showClients: settings?.show_clients ?? true,
          timezone: settings?.timezone || 'UTC'
        }
      },
      greeting: {
        timeOfDay,
        message: `Good ${timeOfDay}, ${displayName}! 👋`
      },
      stats: {
        pendingProjects: summary.pending_projects,
        newClientInquiries: summary.new_client_inquiries,
        monthlyProductivityPercentage: summary.monthly_productivity_percentage,
        totalProjects: summary.total_projects,
        totalClients: summary.total_clients,
        completedProjectsThisMonth: summary.completed_projects_this_month
      },
      timestamp: now.toISOString()
    };

    res.json(greetingData);
  } catch (error) {
    console.error('Dashboard greeting error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard greeting data' });
  }
});

// Dashboard stats endpoint
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Demo projects
    const projects = demoProjects.filter(p => p.user_id === userId).slice(0, 5);

    // Demo clients
    const clients = demoClients.filter(c => c.user_id === userId).slice(0, 5);

    // Demo productivity metrics
    const productivity = Array.from({ length: 7 }, (_, i) => ({
      metric_date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      productivity_score: Math.floor(Math.random() * 40) + 60
    }));

    res.json({
      projects: {
        total_projects: projects?.length || 0,
        pending_projects: projects?.filter(p => p.status === 'pending').length || 0,
        in_progress_projects: projects?.filter(p => p.status === 'in_progress').length || 0,
        completed_projects: projects?.filter(p => p.status === 'completed').length || 0,
        recent: projects || []
      },
      clients: {
        total_clients: clients?.length || 0,
        new_inquiries: clients?.filter(c => c.inquiry_status === 'new').length || 0,
        recent: clients || []
      },
      productivity: {
        trend: productivity || [],
        currentMonthAverage: productivity?.length > 0 
          ? productivity.reduce((sum, day) => sum + (day.productivity_score || 0), 0) / productivity.length
          : 0
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
});

// Favorite tools endpoints
app.get('/api/dashboard/favorite-tools', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Demo favorite tools
    const favoriteTools = [
      { tool_id: 'pdf-merger' },
      { tool_id: 'qr-generator' },
      { tool_id: 'json-formatter' }
    ];

    // For built-in tools, return basic info
    const builtInTools = {
      'pdf-merger': { name: 'PDF Merger', icon: '📄', category: 'PDF Tools' },
      'qr-generator': { name: 'QR Generator', icon: '📱', category: 'Productivity' },
      'json-formatter': { name: 'JSON Formatter', icon: '🔧', category: 'Development' },
      'color-palette': { name: 'Color Palette', icon: '🎨', category: 'Design' }
    };

    const tools = (favoriteTools || []).map(fav => ({
      ...builtInTools[fav.tool_id] || { name: fav.tool_id, icon: '🛠️', category: 'Other' },
      usage: '0 times'
    }));

    res.json({ tools: tools.slice(0, 4) });
  } catch (error) {
    console.error('Favorite tools fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch favorite tools' });
  }
});

app.post('/api/dashboard/favorite-tools/:toolId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { toolId } = req.params;

    // Demo favorite toggle (always succeeds)
    const isCurrentlyFavorite = Math.random() > 0.5;
    
    res.json({ 
      message: isCurrentlyFavorite ? 'Removed from favorites' : 'Added to favorites', 
      isFavorite: !isCurrentlyFavorite 
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ error: 'Failed to toggle favorite' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`
🚀 ToolVerse Backend Started!
📍 Server: http://localhost:${PORT}
📊 Health: http://localhost:${PORT}/health
🌍 Environment: ${process.env.NODE_ENV || 'development'}
🎯 All APIs consolidated in one server
  `);
});

module.exports = app;
