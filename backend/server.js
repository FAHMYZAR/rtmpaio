import express from 'express';
import cors from 'cors';
import { MongoClient, ObjectId } from 'mongodb';

const app = express();
const PORT = process.env.PORT || 4000;

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://fahmyzzx:pami123%23@localhost:27017/';
const DB_NAME = 'db_rtmpaio';

let db;
let settingsCollection;
let streamKeysCollection;

// Connect to MongoDB
async function connectDB() {
  try {
    const client = new MongoClient(MONGO_URI);
    await client.connect();
    db = client.db(DB_NAME);
    settingsCollection = db.collection('settings');
    streamKeysCollection = db.collection('stream_keys');
    
    // Initialize default settings if not exists
    const existing = await settingsCollection.findOne({ _id: 'app_settings' });
    if (!existing) {
      await settingsCollection.insertOne({
        _id: 'app_settings',
        appName: 'live',
        audioEnabled: true,
        lowLatency: true,
        gopCache: false,
        theme: 'dark',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('[MongoDB] Default settings created');
    }
    
    // Initialize default stream key if none exists
    const existingKeys = await streamKeysCollection.countDocuments();
    if (existingKeys === 0) {
      await streamKeysCollection.insertOne({
        name: 'Default Stream',
        key: 'drone',
        description: 'Default stream key for drone',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('[MongoDB] Default stream key created');
    }
    
    console.log('[MongoDB] Connected to database:', DB_NAME);
  } catch (error) {
    console.error('[MongoDB] Connection error:', error.message);
    process.exit(1);
  }
}

// Middleware
app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes

// GET /api/settings - Get all settings
app.get('/api/settings', async (req, res) => {
  try {
    const settings = await settingsCollection.findOne({ _id: 'app_settings' });
    if (!settings) {
      return res.status(404).json({ error: 'Settings not found' });
    }
    // Remove MongoDB internal fields
    const { _id, createdAt, updatedAt, ...data } = settings;
    res.json(data);
  } catch (error) {
    console.error('[API] Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// PUT /api/settings - Update settings
app.put('/api/settings', async (req, res) => {
  try {
    const updates = req.body;
    
    // Validate input
    const allowedFields = ['streamKey', 'appName', 'audioEnabled', 'lowLatency', 'gopCache', 'theme'];
    const filteredUpdates = {};
    
    for (const key of allowedFields) {
      if (updates[key] !== undefined) {
        filteredUpdates[key] = updates[key];
      }
    }
    
    if (Object.keys(filteredUpdates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }
    
    filteredUpdates.updatedAt = new Date();
    
    await settingsCollection.updateOne(
      { _id: 'app_settings' },
      { $set: filteredUpdates }
    );
    
    const updated = await settingsCollection.findOne({ _id: 'app_settings' });
    const { _id, createdAt, updatedAt, ...data } = updated;
    
    console.log('[API] Settings updated:', filteredUpdates);
    res.json(data);
  } catch (error) {
    console.error('[API] Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

// PATCH /api/settings - Partial update (single field)
app.patch('/api/settings', async (req, res) => {
  try {
    const updates = req.body;
    updates.updatedAt = new Date();
    
    await settingsCollection.updateOne(
      { _id: 'app_settings' },
      { $set: updates }
    );
    
    const updated = await settingsCollection.findOne({ _id: 'app_settings' });
    const { _id, createdAt, updatedAt, ...data } = updated;
    
    res.json(data);
  } catch (error) {
    console.error('[API] Error patching settings:', error);
    res.status(500).json({ error: 'Failed to patch settings' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    database: db ? 'connected' : 'disconnected'
  });
});

// ========== STREAM KEYS API ==========

// GET /api/stream-keys - Get all stream keys
app.get('/api/stream-keys', async (req, res) => {
  try {
    const keys = await streamKeysCollection.find({}).sort({ createdAt: -1 }).toArray();
    const result = keys.map(({ _id, ...rest }) => ({
      id: _id.toString(),
      ...rest
    }));
    res.json(result);
  } catch (error) {
    console.error('[API] Error fetching stream keys:', error);
    res.status(500).json({ error: 'Failed to fetch stream keys' });
  }
});

// GET /api/stream-keys/:id - Get single stream key
app.get('/api/stream-keys/:id', async (req, res) => {
  try {
    const key = await streamKeysCollection.findOne({ _id: new ObjectId(req.params.id) });
    if (!key) {
      return res.status(404).json({ error: 'Stream key not found' });
    }
    const { _id, ...rest } = key;
    res.json({ id: _id.toString(), ...rest });
  } catch (error) {
    console.error('[API] Error fetching stream key:', error);
    res.status(500).json({ error: 'Failed to fetch stream key' });
  }
});

// POST /api/stream-keys - Create new stream key
app.post('/api/stream-keys', async (req, res) => {
  try {
    const { name, key, description } = req.body;
    
    if (!name || !key) {
      return res.status(400).json({ error: 'Name and key are required' });
    }
    
    // Check if key already exists
    const existing = await streamKeysCollection.findOne({ key });
    if (existing) {
      return res.status(409).json({ error: 'Stream key already exists' });
    }
    
    const newKey = {
      name,
      key,
      description: description || '',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await streamKeysCollection.insertOne(newKey);
    
    console.log('[API] Stream key created:', key);
    res.status(201).json({
      id: result.insertedId.toString(),
      ...newKey
    });
  } catch (error) {
    console.error('[API] Error creating stream key:', error);
    res.status(500).json({ error: 'Failed to create stream key' });
  }
});

// PUT /api/stream-keys/:id - Update stream key
app.put('/api/stream-keys/:id', async (req, res) => {
  try {
    const { name, key, description, isActive } = req.body;
    
    const updates = { updatedAt: new Date() };
    if (name !== undefined) updates.name = name;
    if (key !== undefined) updates.key = key;
    if (description !== undefined) updates.description = description;
    if (isActive !== undefined) updates.isActive = isActive;
    
    // Check if new key conflicts with existing
    if (key) {
      const existing = await streamKeysCollection.findOne({ 
        key, 
        _id: { $ne: new ObjectId(req.params.id) } 
      });
      if (existing) {
        return res.status(409).json({ error: 'Stream key already exists' });
      }
    }
    
    await streamKeysCollection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updates }
    );
    
    const updated = await streamKeysCollection.findOne({ _id: new ObjectId(req.params.id) });
    if (!updated) {
      return res.status(404).json({ error: 'Stream key not found' });
    }
    
    const { _id, ...rest } = updated;
    console.log('[API] Stream key updated:', req.params.id);
    res.json({ id: _id.toString(), ...rest });
  } catch (error) {
    console.error('[API] Error updating stream key:', error);
    res.status(500).json({ error: 'Failed to update stream key' });
  }
});

// DELETE /api/stream-keys/:id - Delete stream key
app.delete('/api/stream-keys/:id', async (req, res) => {
  try {
    const result = await streamKeysCollection.deleteOne({ _id: new ObjectId(req.params.id) });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Stream key not found' });
    }
    
    console.log('[API] Stream key deleted:', req.params.id);
    res.json({ success: true, message: 'Stream key deleted' });
  } catch (error) {
    console.error('[API] Error deleting stream key:', error);
    res.status(500).json({ error: 'Failed to delete stream key' });
  }
});

// Start server
connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] API running on http://0.0.0.0:${PORT}`);
  });
});
