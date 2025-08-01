// Import Express.js
const express = require('express');
const db = require('./config/dbConfig');
// Create an Express app
const app = express();
// Middleware to parse JSON bodies
app.use(express.json());
// Set port and verify_token
const port = process.env.PORT || 3000;
const verifyToken = process.env.VERIFY_TOKEN;

db.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Error running query:', err);
    } else {
        console.log('Database time:', res.rows[0]);
    }
});
// Route for GET requests
app.get('/', (req, res) => {
  const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': token } = req.query;
  if (mode === 'subscribe' && token === verifyToken) {
    console.log('WEBHOOK VERIFIED');
    res.status(200).send(challenge);
  } else {
    res.status(403).end();
  }
});
// Route for POST requests
// app.post('/', (req, res) => {
//   const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
//   console.log(`\n\nWebhook received ${timestamp}\n`);
//   console.log(JSON.stringify(req.body, null, 2));
//   res.status(200).end();
// });

//POST SERVICE

app.post('/', async (req, res) => {
  try {
    const input = req.body;

    // Basic validation
    if (!input.entry || !input.entry[0]?.changes) {
      return res.status(400).json({ message: 'Invalid webhook payload' });
    }

    const change = input.entry[0].changes[0].value;
    const contact = change.contacts?.[0];
    const message = change.messages?.[0];
    const metadata = change.metadata;

    if (!contact || !message || !metadata) {
      return res.status(400).json({ message: 'Missing contact, message, or metadata' });
    }

    const query = `
      INSERT INTO public.user_mast (
        message_id,
        wa_id,
        user_name,
        timestamp,
        message_type,
        message_text,
        waba_id,
        phone_number_id,
        display_phone_number
      )
      VALUES ($1, $2, $3, to_timestamp($4), $5, $6, $7, $8, $9)
      ON CONFLICT (message_id) DO NOTHING
    `;

    const values = [
      message.id,
      contact.wa_id,
      contact.profile?.name || null,
      parseInt(message.timestamp),
      message.type,
      message.text?.body || null,
      input.entry[0].id,
      metadata.phone_number_id,
      metadata.display_phone_number
    ];

    db.query(query, values, (err, result) => {
      if (err) {
        console.error('Database insert error:', err.stack);
        return res.status(500).json({ message: 'Database error' });
      }
      res.status(200).json({ message: 'Message processed successfully' });
    });

  } catch (error) {
    console.error('Unexpected error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`\nListening on port ${port}\n`);
});