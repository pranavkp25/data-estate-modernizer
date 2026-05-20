# Data Estate Modernizer

A web application that helps organizations diagnose and modernize their fragmented data landscapes using IBM's Modern Data Architecture approach.

## Overview

Most organizations operate in a brownfield data landscape — fragmented, duplicative systems that increase cost, reduce flexibility, and limit business agility. This tool helps them shift from monolithic IT-driven models to business-led, domain-driven platforms.

## Features

### 3-Step Process

1. **Describe (Input Form)** - Users provide information about their data landscape:
   - Company name and industry
   - Current data systems (Excel, SAP ERP, Tally ERP, SQL Server, MySQL, Oracle DB, Salesforce CRM, Zoho CRM, Power BI, Flat Files/CSVs)
   - Pain points (Duplicate data, Slow reports, Disconnected silos, High IT costs, Poor data quality, No real-time visibility)
   - Optional additional context
   - IBM Bob API key

2. **Analyze (Loading Screen)** - The app automatically calls IBM Bob API in 3 sequential modes:
   - **Ask Mode**: Diagnoses data debt areas, redundant pipelines, and quick wins
   - **Plan Mode**: Creates a prioritized modernization roadmap
   - **Code Mode**: Generates practical SQL and Python transformation scripts

3. **Results** - Displays three result cards:
   - Diagnosis (Ask mode output)
   - Modernization Roadmap (Plan mode output)
   - Generated Code (Code mode output)
   - Download Report button (exports all results as .txt file)
   - Start Over button (resets the form)

## IBM Data Transformation Alignment

The application reflects IBM's 4 pillars:

1. **Modern Data Architecture** - The blueprint Bob generates
2. **Data Transformation Method** - The 3-step Ask→Plan→Code flow
3. **Modern Data Accelerators** - Bob as the GenAI accelerator
4. **Industry Data Products** - Output is a ready-to-use data product

## How IBM Bob Works at Each Stage

### Stage 1: Ask Mode (Diagnosis)
IBM Bob acts as a data modernization consultant, analyzing the client's data landscape to:
- Identify critical data debt areas
- Find redundant pipelines
- Spot quick wins
- Align findings with IBM Modern Data Architecture principles

**System Prompt**: "You are IBM Bob in Ask mode — a data modernization consultant. Analyze the client data landscape and identify critical data debt areas, redundant pipelines, and quick wins. Align with IBM Modern Data Architecture principles."

### Stage 2: Plan Mode (Roadmap)
IBM Bob acts as a senior data architect, creating a prioritized modernization roadmap based on:
- The diagnosis from Ask mode
- Company context and industry specifics
- Best practices for data transformation

**System Prompt**: "You are IBM Bob in Plan mode — a senior data architect. Create a prioritized modernization roadmap based on the diagnosis."

### Stage 3: Code Mode (Implementation)
IBM Bob acts as a senior data engineer, generating:
- Practical SQL queries
- Python transformation scripts
- Code to fix the top priority modernization issue

**System Prompt**: "You are IBM Bob in Code mode — a senior data engineer. Generate practical SQL and Python code to fix the top priority modernization issue."

## Tech Stack

- **React** (functional components, hooks)
- **Plain CSS** (no external libraries)
- **Fetch API** for IBM Bob API calls
- **API**: Anthropic Claude API (claude-sonnet-4-20250514)

## Installation

1. Navigate to the project directory:
```bash
cd data-estate-modernizer
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. Fill in the form with your organization's data landscape details
2. Enter your IBM Bob API key (Anthropic API key)
3. Click "Analyze My Data Estate"
4. Wait for IBM Bob to process through all three modes
5. Review the diagnosis, roadmap, and generated code
6. Download the complete report as a text file
7. Use "Start Over" to analyze another data estate

## API Configuration

The application uses the Anthropic Claude API:
- **Endpoint**: `https://api.anthropic.com/v1/messages`
- **Model**: `claude-sonnet-4-20250514`
- **Required Headers**:
  - `Content-Type: application/json`
  - `x-api-key: YOUR_API_KEY`
  - `anthropic-version: 2023-06-01`

## File Structure

```
data-estate-modernizer/
├── public/
│   └── index.html          # HTML entry point
├── src/
│   ├── App.js              # Main React component
│   ├── App.css             # Styling
│   └── index.js            # React DOM rendering
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## Features

- ✅ Clean, professional UI with gradient design
- ✅ Error handling for API failures
- ✅ All state managed in React (no localStorage)
- ✅ Mobile responsive design
- ✅ Loading indicators for each API call stage
- ✅ Downloadable session report (.txt format)
- ✅ Multi-select tags and cards for user input
- ✅ Three distinct result cards with mode badges

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is created for the IBM hackathon submission.

## Powered by IBM Bob

This application leverages IBM Bob (Claude Sonnet 4) to provide intelligent data modernization insights aligned with IBM's Modern Data Architecture principles.