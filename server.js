import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const EMAIL = process.env.OFFICIAL_EMAIL;
const GEMINI_KEY = process.env.GEMINI_API_KEY;

// Check if required env variables are set
if (!EMAIL || !GEMINI_KEY) {
    console.error('Missing required environment variables!');
    console.error('Please set OFFICIAL_EMAIL and GEMINI_API_KEY in .env file');
    process.exit(1);
}

// Helper function to check if number is prime
function isPrime(num) {
    if (num <= 1) return false;
    if (num === 2) return true;
    if (num % 2 === 0) return false;

    for (let i = 3; i <= Math.sqrt(num); i += 2) {
        if (num % i === 0) return false;
    }
    return true;
}

// Calculate GCD using Euclidean algorithm
function gcd(a, b) {
    while (b !== 0) {
        let temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}

// POST /bfhl - main endpoint
app.post('/bfhl', async (req, res) => {
    try {
        const body = req.body;

        // Basic validation
        if (!body || Object.keys(body).length === 0) {
            return res.status(400).json({
                is_success: false,
                error: 'Request body is empty'
            });
        }

        const keys = Object.keys(body);

        // Should have exactly one operation
        if (keys.length !== 1) {
            return res.status(400).json({
                is_success: false,
                error: 'Send exactly one operation at a time'
            });
        }

        const operation = keys[0];
        const value = body[operation];
        let result;

        // Handle fibonacci
        if (operation === 'fibonacci') {
            if (!Number.isInteger(value) || value <= 0 || value > 100) {
                return res.status(400).json({
                    is_success: false,
                    error: 'Fibonacci needs a number between 1 and 100'
                });
            }

            // Generate fibonacci series
            result = [0, 1];
            if (value === 1) result = [0];
            else if (value > 2) {
                for (let i = 2; i < value; i++) {
                    result.push(result[i - 1] + result[i - 2]);
                }
            }
        }

        // Handle prime numbers
        else if (operation === 'prime') {
            if (!Array.isArray(value) || value.length === 0) {
                return res.status(400).json({
                    is_success: false,
                    error: 'Prime needs a non-empty array of numbers'
                });
            }

            // Filter out prime numbers
            result = value.filter(num => isPrime(num));
        }

        // Handle LCM
        else if (operation === 'lcm') {
            if (!Array.isArray(value) || value.length === 0) {
                return res.status(400).json({
                    is_success: false,
                    error: 'LCM needs a non-empty array of positive numbers'
                });
            }

            // Check all are positive integers
            if (!value.every(n => Number.isInteger(n) && n > 0)) {
                return res.status(400).json({
                    is_success: false,
                    error: 'LCM needs positive integers only'
                });
            }

            // Calculate LCM of array
            result = value.reduce((lcm, num) => {
                return Math.abs(lcm * num) / gcd(lcm, num);
            });
        }

        // Handle HCF (GCD)
        else if (operation === 'hcf') {
            if (!Array.isArray(value) || value.length === 0) {
                return res.status(400).json({
                    is_success: false,
                    error: 'HCF needs a non-empty array of positive numbers'
                });
            }

            // Check all are positive integers
            if (!value.every(n => Number.isInteger(n) && n > 0)) {
                return res.status(400).json({
                    is_success: false,
                    error: 'HCF needs positive integers only'
                });
            }

            // Calculate HCF of array
            result = value.reduce((hcf, num) => gcd(hcf, num));
        }

        // Handle Gemini question
        else if (operation === 'AI') {
            if (typeof value !== 'string' || value.trim() === '') {
                return res.status(400).json({
                    is_success: false,
                    error: 'AI needs a question as a string'
                });
            }

            try {
                const genAI = new GoogleGenerativeAI(GEMINI_KEY);
                const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

                const prompt = `Answer in exactly ONE word only. No punctuation or explanation.\n\nQuestion: ${value}`;
                const response = await model.generateContent(prompt);
                const text = response.response.text();

                // Clean up the response - just get first word
                result = text.trim().replace(/[.,!?;:'"]/g, '').split(/\s+/)[0];

            } catch (error) {
                console.error('Gemini API error:', error.message);
                return res.status(500).json({
                    is_success: false,
                    error: 'Could not get answer from Gemini'
                });
            }
        }

        // Unknown operation
        else {
            return res.status(400).json({
                is_success: false,
                error: 'Unknown operation. Use: fibonacci, prime, lcm, hcf, or AI'
            });
        }

        // Send success response
        res.json({
            is_success: true,
            official_email: EMAIL,
            data: result
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            is_success: false,
            error: 'Something went wrong'
        });
    }
});

// GET /health - simple health check
app.get('/health', (req, res) => {
    res.json({
        is_success: true,
        official_email: EMAIL
    });
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        is_success: false,
        error: 'Route not found'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Email: ${EMAIL}`);
});
