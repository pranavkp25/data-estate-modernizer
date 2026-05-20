import React, { useState } from 'react';
import './App.css';
import { jsPDF } from 'jspdf';

// Backend API endpoint
const API_ENDPOINT = process.env.REACT_APP_API_ENDPOINT || 'http://localhost:3001/api/bob';

function App() {
  // Step management
  const [currentStep, setCurrentStep] = useState(1);
  
  // Form data
  const [formData, setFormData] = useState({
    companyName: '',
    industry: '',
    description: ''
  });
  
  // Loading states
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  
  // Results
  const [results, setResults] = useState({
    diagnosis: '',
    roadmap: '',
    code: ''
  });
  
  // Error handling
  const [error, setError] = useState('');

  // Available options
  const industries = ['Retail', 'Healthcare', 'Banking', 'Manufacturing', 'Logistics', 'Other'];

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };


  // Validate form
  const validateForm = () => {
    if (!formData.companyName.trim()) return 'Company name is required';
    if (!formData.industry) return 'Please select an industry';
    if (!formData.description.trim()) return 'Data landscape description is required';
    return null;
  };

  // Call IBM Bob API through backend proxy
  const callBobAPI = async (systemPrompt, userPrompt) => {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        systemPrompt,
        userPrompt
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API call failed with status ${response.status}`);
    }

    const data = await response.json();
    return data.text;
  };

  // Get industry-specific entity name
  const getEntityName = () => {
    const entityMap = {
      'Healthcare': 'patient',
      'Retail': 'customer',
      'Banking': 'account',
      'Manufacturing': 'asset',
      'Logistics': 'shipment',
      'Other': 'record'
    };
    return entityMap[formData.industry] || 'record';
  };

  // Generate user prompt from form data
  const generateUserPrompt = () => {
    return `Company Name: ${formData.companyName}
Industry: ${formData.industry}

Data Landscape Description:
${formData.description}

CRITICAL INSTRUCTIONS:
- Always address responses directly to ${formData.companyName}
- Always reference their specific industry (${formData.industry})
- Use industry-appropriate terminology (e.g., ${getEntityName()} for ${formData.industry})
- Never use generic placeholders like "source1", "table1", or "Company X"
- Base all recommendations on their actual described systems and challenges
- Provide specific, actionable insights tailored to ${formData.companyName}'s situation`;
  };

  // Handle form submission and API calls
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setLoading(true);
    setCurrentStep(2);

    try {
      // Call 1: Ask Mode - Diagnosis
      setLoadingStage(`Bob Ask mode — diagnosing ${formData.companyName}'s data landscape...`);
      const askSystemPrompt = `You are IBM Bob in Ask mode — a data modernization consultant specializing in ${formData.industry} industry.

CRITICAL REQUIREMENTS:
1. Address all responses directly to ${formData.companyName} by name
2. Reference their specific systems and technologies mentioned in their description
3. Use ${formData.industry}-specific terminology and examples
4. Use "${getEntityName()}" as the primary entity name in all examples (not "customer", "record", or generic terms)
5. Identify data debt areas specific to their described environment
6. Provide quick wins that directly address their stated challenges
7. Never use placeholder names - use actual system names from their description

Analyze ${formData.companyName}'s data landscape and provide a detailed diagnosis aligned with IBM Modern Data Architecture principles.`;
      const userPrompt = generateUserPrompt();
      const diagnosis = await callBobAPI(askSystemPrompt, userPrompt);
      
      setResults(prev => ({ ...prev, diagnosis }));

      // Call 2: Plan Mode - Roadmap
      setLoadingStage(`Bob Plan mode — building ${formData.companyName}'s modernization roadmap...`);
      const planSystemPrompt = `You are IBM Bob in Plan mode — a senior data architect specializing in ${formData.industry} industry transformations.

CRITICAL REQUIREMENTS:
1. Address the roadmap directly to ${formData.companyName}
2. Reference their specific systems by name in each phase
3. Use ${formData.industry}-specific use cases and examples
4. Use "${getEntityName()}" as the primary entity in all code examples
5. Map each phase to their specific challenges mentioned in the description
6. Provide concrete timelines and success metrics relevant to ${formData.industry}
7. Never use generic system names - use their actual systems

Create a prioritized modernization roadmap for ${formData.companyName} based on the diagnosis.`;
      const planUserPrompt = `${userPrompt}

Diagnosis Result:
${diagnosis}

Based on this diagnosis, create a detailed, prioritized modernization roadmap specifically for ${formData.companyName}.`;
      const roadmap = await callBobAPI(planSystemPrompt, planUserPrompt);
      
      setResults(prev => ({ ...prev, roadmap }));

      // Call 3: Code Mode - Implementation
      setLoadingStage(`Bob Code mode — generating ${formData.companyName}'s transformation scripts...`);
      const codeSystemPrompt = `You are IBM Bob in Code mode — a senior data engineer specializing in ${formData.industry} data systems.

CRITICAL REQUIREMENTS:
1. Generate code specifically for ${formData.companyName}'s environment
2. Use their actual system names in table/database references
3. Use "${getEntityName()}" as the primary entity name in ALL code (table names, variables, comments)
4. Include ${formData.industry}-specific fields and logic
5. Reference their specific technologies mentioned in the description
6. Add comments explaining how this solves their specific challenges
7. Never use generic names like "source1", "table1", "customer_data" - use ${getEntityName()}_data or their actual system names

Generate practical, production-ready SQL and Python code for ${formData.companyName} to address the top priority issue from the roadmap.`;
      const codeUserPrompt = `${userPrompt}

Modernization Roadmap:
${roadmap}

Generate practical SQL and Python code specifically for ${formData.companyName} to address the top priority issue from the roadmap. Use their actual system names and ${getEntityName()} as the primary entity.`;
      const code = await callBobAPI(codeSystemPrompt, codeUserPrompt);
      
      setResults(prev => ({ ...prev, code }));

      // Move to results step
      setLoading(false);
      setCurrentStep(3);
    } catch (err) {
      setError(`Error: ${err.message}`);
      setLoading(false);
      setCurrentStep(1);
    }
  };

  // Download report as PDF
  const downloadReport = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const maxWidth = pageWidth - 2 * margin;
    let yPosition = margin;

    // Helper function to add text with word wrap
    const addText = (text, fontSize = 10, isBold = false) => {
      doc.setFontSize(fontSize);
      doc.setFont('helvetica', isBold ? 'bold' : 'normal');
      
      const lines = doc.splitTextToSize(text, maxWidth);
      
      lines.forEach(line => {
        if (yPosition > pageHeight - margin) {
          doc.addPage();
          yPosition = margin;
        }
        doc.text(line, margin, yPosition);
        yPosition += fontSize * 0.5;
      });
      yPosition += 5;
    };

    // Helper function to add section header
    const addSection = (title) => {
      yPosition += 5;
      doc.setFillColor(15, 98, 254);
      doc.rect(margin, yPosition - 5, maxWidth, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(title, margin + 2, yPosition);
      doc.setTextColor(0, 0, 0);
      yPosition += 10;
    };

    // Title
    doc.setFillColor(102, 126, 234);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('DATA ESTATE MODERNIZER REPORT', pageWidth / 2, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text('Powered by IBM Bob', pageWidth / 2, 30, { align: 'center' });
    doc.setTextColor(0, 0, 0);
    yPosition = 50;

    // Generated date
    addText(`Generated: ${new Date().toLocaleString()}`, 9);
    yPosition += 5;

    // Company Information
    addSection('COMPANY INFORMATION');
    addText(`Company: ${formData.companyName}`, 10, true);
    addText(`Industry: ${formData.industry}`, 10, true);
    addText('Data Landscape Description:', 10, true);
    addText(formData.description, 9);

    // Extract systems and pain points from description
    // This is a simple extraction - in production, you might parse more intelligently
    const descriptionLower = formData.description.toLowerCase();
    const detectedSystems = [];
    const systemKeywords = ['excel', 'sap', 'tally', 'sql', 'mysql', 'oracle', 'salesforce', 'zoho', 'power bi', 'csv', 'erp', 'crm'];
    systemKeywords.forEach(keyword => {
      if (descriptionLower.includes(keyword)) {
        detectedSystems.push(keyword.toUpperCase());
      }
    });

    // Data Systems Analyzed
    if (detectedSystems.length > 0) {
      addSection('DATA SYSTEMS ANALYZED');
      addText('The following systems were identified and analyzed in this assessment:', 9);
      detectedSystems.forEach(system => {
        addText(`• ${system}`, 9);
      });
    }

    // Diagnosis
    addSection('DIAGNOSIS (Ask Mode)');
    addText(results.diagnosis, 9);

    // Roadmap
    addSection('MODERNIZATION ROADMAP (Plan Mode)');
    addText(results.roadmap, 9);

    // Code
    addSection('TRANSFORMATION CODE (Code Mode)');
    addText(results.code, 8);

    // Pain Points Addressed - Extract from description
    const painPointKeywords = {
      'duplicate': 'Duplicate data',
      'slow': 'Slow reports',
      'silo': 'Disconnected silos',
      'cost': 'High IT costs',
      'quality': 'Poor data quality',
      'real-time': 'No real-time visibility',
      'manual': 'Manual processes',
      'integration': 'Integration challenges'
    };
    
    const detectedPainPoints = [];
    Object.entries(painPointKeywords).forEach(([keyword, painPoint]) => {
      if (descriptionLower.includes(keyword)) {
        detectedPainPoints.push(painPoint);
      }
    });

    if (detectedPainPoints.length > 0) {
      addSection('PAIN POINTS ADDRESSED');
      addText('This modernization plan addresses the following challenges:', 9, true);
      detectedPainPoints.forEach(painPoint => {
        addText(`• ${painPoint}`, 9);
      });
      yPosition += 3;
      addText('Resolution Mapping:', 9, true);
      addText('• Phase 1 (Foundation): Establishes governance and quality standards', 8);
      addText('• Phase 2 (Quick Wins): Addresses immediate operational pain points', 8);
      addText('• Phase 3 (Platform Modernization): Resolves systemic integration issues', 8);
      addText('• Phase 4 (Advanced Capabilities): Enables real-time and predictive capabilities', 8);
    }

    // IBM Alignment
    addSection('IBM DATA TRANSFORMATION ALIGNMENT');
    addText('This report reflects IBM\'s 4 pillars:', 10, true);
    addText('• Modern Data Architecture (the blueprint Bob generates)', 9);
    addText('• Data Transformation Method (the 3-step Ask→Plan→Code flow)', 9);
    addText('• Modern Data Accelerators (Bob as the GenAI accelerator)', 9);
    addText('• Industry Data Products (output is a ready-to-use data product)', 9);

    // Save PDF
    doc.save(`data-estate-modernizer-report-${formData.companyName.replace(/\s+/g, '-')}-${Date.now()}.pdf`);
  };

  // Reset application
  const startOver = () => {
    setCurrentStep(1);
    setFormData({
      companyName: '',
      industry: '',
      description: ''
    });
    setResults({
      diagnosis: '',
      roadmap: '',
      code: ''
    });
    setError('');
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>Data Estate Modernizer</h1>
        <p className="powered-by">Powered by IBM Bob</p>
      </header>

      <main className="app-main">
        {/* Step 1: Input Form */}
        {currentStep === 1 && (
          <div className="step-container">
            <h2>Step 1: Describe Your Data Landscape</h2>
            <form onSubmit={handleSubmit} className="input-form">
              {/* Company Name */}
              <div className="form-group">
                <label htmlFor="companyName">Company Name *</label>
                <input
                  type="text"
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleInputChange}
                  placeholder="Enter your company name"
                  required
                />
              </div>

              {/* Industry */}
              <div className="form-group">
                <label htmlFor="industry">Industry *</label>
                <select
                  id="industry"
                  name="industry"
                  value={formData.industry}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select an industry</option>
                  {industries.map(ind => (
                    <option key={ind} value={ind}>{ind}</option>
                  ))}
                </select>
              </div>

              {/* Data Landscape Description */}
              <div className="form-group">
                <label htmlFor="description">Data Landscape Description *</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your current data landscape, including systems, pain points, challenges, and any other relevant details..."
                  rows="8"
                  required
                />
              </div>

              {/* Error Message */}
              {error && <div className="error-message">{error}</div>}

              {/* Submit Button */}
              <button type="submit" className="submit-button">
                Analyze My Data Estate
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Loading/Analysis */}
        {currentStep === 2 && loading && (
          <div className="step-container loading-container">
            <h2>Step 2: Analyzing Your Data Landscape</h2>
            <div className="loading-spinner"></div>
            <p className="loading-text">{loadingStage}</p>
            <div className="loading-info">
              <p>IBM Bob is working through three specialized modes:</p>
              <ul>
                <li>Ask Mode: Diagnosing data debt and identifying quick wins</li>
                <li>Plan Mode: Creating a prioritized modernization roadmap</li>
                <li>Code Mode: Generating transformation scripts</li>
              </ul>
            </div>
          </div>
        )}

        {/* Step 3: Results */}
        {currentStep === 3 && (
          <div className="step-container">
            <h2>Step 3: Your Modernization Blueprint</h2>
            
            <div className="results-container">
              {/* Diagnosis Card */}
              <div className="result-card">
                <div className="result-header">
                  <h3>Diagnosis</h3>
                  <span className="mode-badge ask-mode">Ask Mode</span>
                </div>
                <div className="result-content">
                  <pre>{results.diagnosis}</pre>
                </div>
              </div>

              {/* Roadmap Card */}
              <div className="result-card">
                <div className="result-header">
                  <h3>Modernization Roadmap</h3>
                  <span className="mode-badge plan-mode">Plan Mode</span>
                </div>
                <div className="result-content">
                  <pre>{results.roadmap}</pre>
                </div>
              </div>

              {/* Code Card */}
              <div className="result-card">
                <div className="result-header">
                  <h3>Transformation Code</h3>
                  <span className="mode-badge code-mode">Code Mode</span>
                </div>
                <div className="result-content">
                  <pre>{results.code}</pre>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button onClick={downloadReport} className="download-button">
                Download Report
              </button>
              <button onClick={startOver} className="start-over-button">
                Start Over
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>Built with IBM's Modern Data Architecture principles</p>
        <p className="footer-pillars">
          Modern Data Architecture • Data Transformation Method • 
          Modern Data Accelerators • Industry Data Products
        </p>
      </footer>
    </div>
  );
}

export default App;

// Made with Bob
