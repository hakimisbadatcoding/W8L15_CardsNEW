const express = require('express');
const mysql = require('mysql2/promise');
require('dotenv').config();

// Note: Ensure this port is for your Express server,
// NOT the database port. Render usually expects process.env.PORT
const port = process.env.PORT || 3000;

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT, // <--- MUST be your Aiven port (e.g., 12345)
    ssl: {
        rejectUnauthorized: false // <--- REQUIRED for Aiven
    },
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Create a Connection Pool instead of individual connections
const pool = mysql.createPool(dbConfig);

const app = express();
app.use(express.json());

app.get('/allcards', async (req, res) => {
    try {
        // Use the pool to get a connection automatically
        const [rows] = await pool.execute('SELECT * FROM Cards');
        res.json(rows);
    } catch (err) {
        console.error("Database Error:", err);
        res.status(500).json({ message: 'Server error for allcards', error: err.message });
    }
});

app.post('/addcard', async (req, res) => {
    const { Card_name, Card_pic } = req.body;
    try {
        await pool.execute('INSERT INTO Cards (Card_name, Card_pic) VALUES (?, ?)', [Card_name, Card_pic]);
        res.status(201).json({ message: `Card ${Card_name} added successfully` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error - could not add card' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
