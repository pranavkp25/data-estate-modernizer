const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const util = require('util');
require('dotenv').config();

const execPromise = util.promisify(exec);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API key from environment variable
const BOB_API_KEY = process.env.BOB_API_KEY;

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend server is running' });
});

// Proxy endpoint for IBM Bob CLI
app.post('/api/bob', async (req, res) => {
  try {
    // Validate API key
    if (!BOB_API_KEY) {
      return res.status(500).json({
        error: 'API key not configured on server'
      });
    }

    const { systemPrompt, userPrompt } = req.body;

    // Validate request body
    if (!systemPrompt || !userPrompt) {
      return res.status(400).json({
        error: 'Missing required fields: systemPrompt and userPrompt'
      });
    }

    // Combine system prompt and user prompt
    const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;
    
    // Escape quotes in the prompt for shell execution
    const escapedPrompt = fullPrompt.replace(/"/g, '\\"');
    
    // Execute bob CLI command
    const command = `bob --auth-method api-key -p "${escapedPrompt}"`;
    
    console.log('Executing IBM Bob CLI...');
    
    const { stdout, stderr } = await execPromise(command, {
      env: { ...process.env, BOB_API_KEY },
      maxBuffer: 10 * 1024 * 1024 // 10MB buffer for large responses
    });

    if (stderr) {
      console.error('Bob CLI stderr:', stderr);
    }

    if (!stdout || stdout.trim() === '') {
      throw new Error('Bob CLI returned empty response');
    }

    res.json({ text: stdout.trim() });

  } catch (error) {
    console.error('Error calling IBM Bob CLI:', error);
    res.status(500).json({
      error: 'Internal server error: ' + error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`API key configured: ${BOB_API_KEY ? 'Yes' : 'No'}`);
});

// Made with Bob
