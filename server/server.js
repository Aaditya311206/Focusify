import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Check if Supabase keys are configured and are not the placeholder strings
const isSupabaseConfigured = 
  process.env.SUPABASE_URL && 
  process.env.SUPABASE_URL !== 'https://your-project-id.supabase.co' &&
  process.env.SUPABASE_ANON_KEY &&
  process.env.SUPABASE_ANON_KEY !== 'your-supabase-anon-key';

let supabase = null;
if (isSupabaseConfigured) {
  try {
    supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
    console.log("🚀 Supabase Client successfully initialized.");
  } catch (e) {
    console.error("❌ Failed to initialize Supabase client:", e.message);
  }
} else {
  console.warn("⚠️ SUPABASE IS NOT CONFIGURED. Express API running in Local Mock Fallback Mode.");
}

// ==========================================
// LOCAL MOCK STATE FOR FALLBACK
// ==========================================
let mockConfig = {
  id: 1,
  blocked_sites: ["facebook.com", "youtube.com", "instagram.com", "twitter.com"],
  is_focus_active: false,
  session_start_time: null,
  session_end_time: null,
  total_duration: 0
};

let mockHistory = [
  { id: '1', created_at: new Date(Date.now() - 3600000 * 2.5).toISOString(), event_type: 'block_prevented', details: 'facebook.com' },
  { id: '2', created_at: new Date(Date.now() - 3600000 * 4.2).toISOString(), event_type: 'block_prevented', details: 'youtube.com' },
  { id: '3', created_at: new Date(Date.now() - 86400000 * 1.2).toISOString(), event_type: 'session_completed', details: '25' },
  { id: '4', created_at: new Date(Date.now() - 86400000 * 2.5).toISOString(), event_type: 'session_completed', details: '50' },
  { id: '5', created_at: new Date(Date.now() - 86400000 * 3.1).toISOString(), event_type: 'block_prevented', details: 'twitter.com' }
];

// ==========================================
// API ROUTES
// ==========================================

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    mode: supabase ? 'supabase' : 'mock-fallback',
    timestamp: new Date().toISOString()
  });
});

// 1. GET /api/config
app.get('/api/config', async (req, res) => {
  if (supabase) {
    try {
      let { data, error } = await supabase
        .from('focus_config')
        .select('*')
        .eq('id', 1)
        .single();
        
      if (error && error.code === 'PGRST116') {
        // Row doesn't exist, insert default config
        const { data: insertData, error: insertError } = await supabase
          .from('focus_config')
          .insert([{
            id: 1,
            blocked_sites: mockConfig.blocked_sites,
            is_focus_active: false,
            session_start_time: null,
            session_end_time: null,
            total_duration: 0
          }])
          .select()
          .single();
          
        if (insertError) throw insertError;
        return res.json(insertData);
      }
      if (error) throw error;
      return res.json(data);
    } catch (err) {
      console.error("Supabase config query error:", err.message);
      return res.status(500).json({ error: err.message });
    }
  } else {
    return res.json(mockConfig);
  }
});

// 2. POST /api/config
app.post('/api/config', async (req, res) => {
  const { blocked_sites, is_focus_active, session_start_time, session_end_time, total_duration } = req.body;
  
  const updates = {
    id: 1,
    blocked_sites: blocked_sites !== undefined ? blocked_sites : undefined,
    is_focus_active: is_focus_active !== undefined ? is_focus_active : undefined,
    session_start_time: session_start_time !== undefined ? session_start_time : undefined,
    session_end_time: session_end_time !== undefined ? session_end_time : undefined,
    total_duration: total_duration !== undefined ? total_duration : undefined
  };

  // Clean undefined properties
  Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('focus_config')
        .upsert(updates)
        .select()
        .single();
        
      if (error) throw error;
      return res.json(data);
    } catch (err) {
      console.error("Supabase config update error:", err.message);
      return res.status(500).json({ error: err.message });
    }
  } else {
    mockConfig = { ...mockConfig, ...updates };
    return res.json(mockConfig);
  }
});

// 3. POST /api/history
app.post('/api/history', async (req, res) => {
  const { event_type, details } = req.body;
  
  if (!event_type) {
    return res.status(400).json({ error: 'event_type is required' });
  }

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('focus_history')
        .insert([{ event_type, details }])
        .select();
        
      if (error) throw error;
      return res.status(201).json({ success: true, data });
    } catch (err) {
      console.error("Supabase history insert error:", err.message);
      return res.status(500).json({ error: err.message });
    }
  } else {
    const newRecord = {
      id: String(mockHistory.length + 1),
      created_at: new Date().toISOString(),
      event_type,
      details
    };
    mockHistory.unshift(newRecord);
    return res.status(201).json({ success: true, data: newRecord });
  }
});

// 4. GET /api/stats
app.get('/api/stats', async (req, res) => {
  let historyData = [];

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('focus_history')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      historyData = data || [];
    } catch (err) {
      console.error("Supabase stats query error:", err.message);
      return res.status(500).json({ error: err.message });
    }
  } else {
    historyData = [...mockHistory];
  }

  // Aggregate stats
  const totalBlocksAvoided = historyData.filter(h => h.event_type === 'block_prevented').length;
  const sessionsCompleted = historyData.filter(h => h.event_type === 'session_completed').length;
  
  // Calculate daily block counts for the last 7 days
  const dailyStats = [];
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = daysOfWeek[d.getDay()];

    const blocks = historyData.filter(h => {
      const itemDate = h.created_at.split('T')[0];
      return itemDate === dateStr && h.event_type === 'block_prevented';
    }).length;

    const sessions = historyData.filter(h => {
      const itemDate = h.created_at.split('T')[0];
      return itemDate === dateStr && h.event_type === 'session_completed';
    }).length;

    dailyStats.push({
      date: dateStr,
      label: dayLabel,
      blocks,
      sessions
    });
  }

  res.json({
    totalBlocksAvoided,
    sessionsCompleted,
    dailyStats,
    recentHistory: historyData.slice(0, 15)
  });
});

// 5. POST /api/reset-stats
app.post('/api/reset-stats', async (req, res) => {
  if (supabase) {
    try {
      const { error } = await supabase
        .from('focus_history')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all rows
        
      if (error) throw error;
      return res.json({ success: true });
    } catch (err) {
      console.error("Supabase stats reset error:", err.message);
      return res.status(500).json({ error: err.message });
    }
  } else {
    mockHistory = [];
    return res.json({ success: true });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`✨ Nirvana API server listening on http://localhost:${PORT}`);
});
