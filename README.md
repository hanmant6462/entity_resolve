# Stock Prediction Project

This project uses Google's Gemini AI to analyze stock symbols and provide investment advice. It is built with FastAPI and Python.

## Prerequisites

- **Python 3.11+**
- **Google Gemini API Key** (Get one from [Google AI Studio](https://aistudio.google.com/))

## Setup & Installation

1.  **Navigate to the project directory:**
    ```powershell
    cd stock_predict
    ```

2.  **Create a virtual environment:**
    ```powershell
    # Windows
    python -m venv .venv
    ```

3.  **Activate the virtual environment:**
    ```powershell
    # Windows (PowerShell)
    .\.venv\Scripts\Activate.ps1
    ```

4.  **Install dependencies:**
    ```powershell
    pip install -r requirements.txt
    # OR if using poetry/manually:
    pip install fastapi uvicorn pandas requests google-generativeai python-dotenv yfinance networkx rapidfuzz langgraph
    ```

5.  **Configure Environment Variables:**
    Create a `.env` file in the `stock_predict` directory and add your API key:
    ```env
    GEMINI_API_KEY=your_actual_api_key_here
    ```

## Running the Application

Start the FastAPI server:
```powershell
uvicorn main:app --reload
```
The server will start at `http://127.0.0.1:8000`.

## Usage & API Endpoints

Since there is no frontend yet, you can test the API using PowerShell or `curl`.

### 1. Health Check (`/hello`)

**Input:**
```powershell
Invoke-RestMethod -Method POST -Uri http://127.0.0.1:8000/hello
```

**Output:**
```json
{
    "message": "Hello from the view endpoint!"
}
```

### 2. Get Investment Advice (`/advice`)

**Input:**
Provide a stock symbol (e.g., `AAPL` for Apple, `GOOGL` for Google) as a query parameter.

```powershell
$response = Invoke-RestMethod -Method POST -Uri "http://127.0.0.1:8000/advice?stock_symbol=AAPL"
$response
```

**Output:**
The response will be a JSON object containing the AI's analysis.

```json
{
    "advice": "Based on the technical analysis of AAPL ... [Detailed AI Analysis] ... Recommendation: HOLD"
}
```

## Project Structure
- `app/`: Contains the core application logic (controllers, models, views).
- `src/`: Source code including agents and LLM configurations.
- `main.py`: Entry point for the FastAPI application.