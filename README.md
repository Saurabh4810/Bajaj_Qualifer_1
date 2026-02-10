# BFHL API

A simple REST API that does math operations and answers questions using Google Gemini.

## What it does

Two endpoints:

1. **POST /bfhl** - Does different operations based on what you send
2. **GET /health** - Just checks if server is running

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (copy from `.env.example`):
```env
PORT=3000
OFFICIAL_EMAIL=your.email@chitkara.edu.in
GEMINI_API_KEY=your_api_key_here
```

Get your Gemini API key from: https://aistudio.google.com/app/apikey

3. Run the server:
```bash
npm start
```

## How to use

### Health Check
```bash
curl http://localhost:3000/health
```

Returns:
```json
{
  "is_success": true,
  "official_email": "your.email@chitkara.edu.in"
}
```

### Operations

Send **exactly one** of these in your request:

#### 1. Fibonacci
Get fibonacci series of length N (1-100)

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"fibonacci": 7}'
```

Returns: `[0, 1, 1, 2, 3, 5, 8]`

#### 2. Prime Numbers
Filter prime numbers from an array

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"prime": [1,2,3,4,5,6,7,8,9,10]}'
```

Returns: `[2, 3, 5, 7]`

#### 3. LCM
Calculate Least Common Multiple

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"lcm": [12, 15, 20]}'
```

Returns: `60`

#### 4. HCF
Calculate Highest Common Factor (GCD)

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"hcf": [24, 36, 48]}'
```

Returns: `12`

#### 5. Ask Gemini
Get a one-word answer to a question

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"AI": "What color is grass?"}'
```

Returns: `"Green"`

## Response Format

Success:
```json
{
  "is_success": true,
  "official_email": "your.email@chitkara.edu.in",
  "data": <result>
}
```

Error:
```json
{
  "is_success": false,
  "error": "Error message"
}
```

## Deploying

### Render
1. Push code to GitHub
2. Create new Web Service on render.com
3. Set environment variables (OFFICIAL_EMAIL, GEMINI_API_KEY)
4. Deploy

### Railway
1. Create new project on railway.app
2. Connect GitHub repo
3. Add environment variables
4. Deploy

## Notes

- The Gemini endpoint needs a valid API key to work
- If you get "Failed to get answer from Gemini", check your API key
- All other endpoints work without the Gemini key
