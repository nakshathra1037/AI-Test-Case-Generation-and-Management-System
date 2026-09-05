const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const TestCase = require('../models/TestCase');
const Groq = require('groq-sdk');
const Joi = require('joi');
const multer = require('multer');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Validation schemas
const generateTestCaseSchema = Joi.object({
  moduleName: Joi.string().min(1).max(100).required().messages({
    'string.empty': 'Module name is required',
    'string.max': 'Module name must be less than 100 characters',
    'any.required': 'Module name is required'
  }),
  functionalRequirement: Joi.string().min(10).max(2000).required().messages({
    'string.empty': 'Functional requirement is required',
    'string.min': 'Functional requirement must be at least 10 characters',
    'string.max': 'Functional requirement must be less than 2000 characters',
    'any.required': 'Functional requirement is required'
  })
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid('Passed', 'Failed', 'Not Executed').required().messages({
    'any.only': 'Status must be one of: Passed, Failed, Not Executed',
    'any.required': 'Status is required'
  })
});

// Basic NLP Scoring for Risk Prediction
const calculateRiskLevel = (requirement) => {
  const highRiskKeywords = ['payment', 'security', 'authentication', 'database', 'delete', 'update', 'transfer', 'password', 'transaction', 'crash', 'fail'];
  const mediumRiskKeywords = ['profile', 'email', 'notification', 'download', 'upload', 'search', 'filter', 'session'];
  
  let score = 0;
  const text = requirement.toLowerCase();
  const foundKeywords = [];

  highRiskKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      score += 3;
      foundKeywords.push(`${keyword} (High)`);
    }
  });

  mediumRiskKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      score += 1;
      foundKeywords.push(`${keyword} (Medium)`);
    }
  });

  console.log('Risk Analysis Results:');
  console.log('- Text:', text);
  console.log('- Found Keywords:', foundKeywords.length > 0 ? foundKeywords : 'None');
  console.log('- Score:', score);

  if (score >= 5) return 'High';
  if (score >= 2) return 'Medium';
  return 'Low';
};

// Local Fallback Test Case Generator
const generateFallbackTestCases = (moduleName, functionalRequirement, riskLevel) => {
  const cases = [];
  const lowerReq = functionalRequirement.toLowerCase();
  
  // Positive Case
  cases.push({
    scenario: `Verify that the ${moduleName} module successfully executes standard workflows based on requirement: "${functionalRequirement.substring(0, 80).trim()}..."`,
    expectedResult: `The system processes the request correctly, updates state/database, and returns the expected success screen or message.`
  });

  // Validation/Negative Case
  cases.push({
    scenario: `Verify that ${moduleName} rejects missing, empty, or blank mandatory inputs gracefully.`,
    expectedResult: `Validation errors are displayed for each missing field, and the request is blocked from submission.`
  });

  // Security/Authorization or High Risk scenario
  if (riskLevel === 'High' || lowerReq.includes('security') || lowerReq.includes('auth') || lowerReq.includes('login') || lowerReq.includes('payment') || lowerReq.includes('delete')) {
    cases.push({
      scenario: `Verify that ${moduleName} correctly enforces authorization and authentication controls (invalid/missing token, incorrect credentials).`,
      expectedResult: `The transaction/operation is blocked, showing a clear 'Unauthorized' or 'Access Denied' message, and logged for auditing.`
    });
    cases.push({
      scenario: `Verify that ${moduleName} handles database concurrency/integrity constraints or transaction failures.`,
      expectedResult: `The database remains in a consistent state, rolling back partial operations if an error occurs.`
    });
  } else {
    // Medium/Low Risk validation scenario
    cases.push({
      scenario: `Verify that ${moduleName} handles inputs exceeding standard length limits or boundary ranges.`,
      expectedResult: `The inputs are truncated safely or rejected with a clear boundary-limit warning message without crashing.`
    });
  }

  // Edge case/Sanitization
  cases.push({
    scenario: `Verify that input fields in ${moduleName} are sanitized against SQL injection, Cross-Site Scripting (XSS), and support special characters/Unicode.`,
    expectedResult: `The inputs are saved and displayed safely. Script tags or query parameters are treated strictly as text data.`
  });

  return cases;
};

// Configure multer for memory storage uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// @route POST /api/testcases/generate
// @desc Generate test cases using Groq API
router.post('/generate', async (req, res) => {
  try {
    // Validate input
    const { error, value } = generateTestCaseSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.details.map(detail => detail.message) 
      });
    }

    const { moduleName, functionalRequirement } = value;
    const riskLevel = calculateRiskLevel(functionalRequirement);

    let generatedCases = [];
    let isFallback = false;

    if (!process.env.GROQ_API_KEY) {
      console.log('GROQ_API_KEY not configured. Using local fallback generator...');
      generatedCases = generateFallbackTestCases(moduleName, functionalRequirement, riskLevel);
      isFallback = true;
    } else {
      try {
        console.log('Starting Groq API call...');
        console.log('- Module:', moduleName);
        console.log('- Requirement:', functionalRequirement);
        console.log('- Risk Level:', riskLevel);
        
        const prompt = `You are a strict JSON outputting AI that generates software test cases. 
Given the module: "${moduleName}" and requirement: "${functionalRequirement}", generate 3-5 test cases covering Positive, Negative, and Edge scenarios. 
Output exactly a JSON array containing objects with the following keys:
- "scenario" (a short description of the test scenario)
- "expectedResult" (the expected outcome)
Do not include any text outside the JSON array. Do not use markdown blocks.`;

        const modelToUse = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
        console.log(`Sending prompt to Groq API using model ${modelToUse}...`);
        
        let chatCompletion;
        try {
          chatCompletion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: modelToUse,
            temperature: 0.2,
          });
        } catch (primaryModelErr) {
          console.warn(`Primary model ${modelToUse} failed (${primaryModelErr.message}). Trying backup model openai/gpt-oss-20b...`);
          chatCompletion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'openai/gpt-oss-20b',
            temperature: 0.2,
          });
        }

        const aiResponse = chatCompletion.choices[0]?.message?.content || '[]';
        console.log('Raw AI Response:', aiResponse);
        
        // Clean up potential markdown formatting or conversational wrappers
        let cleanedResponse = aiResponse.replace(/```json/gi, '').replace(/```/g, '').trim();
        const arrayStart = cleanedResponse.indexOf('[');
        const arrayEnd = cleanedResponse.lastIndexOf(']');
        if (arrayStart !== -1 && arrayEnd !== -1 && arrayEnd > arrayStart) {
          cleanedResponse = cleanedResponse.substring(arrayStart, arrayEnd + 1);
        }
        console.log('Cleaned Response:', cleanedResponse);
        
        generatedCases = JSON.parse(cleanedResponse);
        console.log('Parsed Test Cases:', generatedCases);
        
        // Validate the generated structure
        if (!Array.isArray(generatedCases) || generatedCases.length === 0) {
          throw new Error('Invalid response format from AI service');
        }
      } catch (apiError) {
        console.error('Groq API Error Details:', {
          message: apiError.message,
          stack: apiError.stack,
          name: apiError.name
        });
        console.log('Using local fallback generator...');
        generatedCases = generateFallbackTestCases(moduleName, functionalRequirement, riskLevel);
        isFallback = true;
      }
    }

    const savedCases = [];
    for (const testCase of generatedCases) {
      // Generate a unique ID with timestamp to avoid collisions
      const testCaseId = `TC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      const newTestCase = new TestCase({
        testCaseId,
        moduleName,
        scenario: testCase.scenario || 'Default Scenario',
        expectedResult: testCase.expectedResult || 'Default Expected Result',
        riskLevel
      });

      try {
        const saved = await newTestCase.save();
        savedCases.push(saved);
      } catch (saveError) {
        console.error('Failed to save test case:', saveError);
        // Continue with other test cases even if one fails
      }
    }

    if (savedCases.length === 0) {
      return res.status(500).json({ error: 'Failed to save any test cases' });
    }

    res.status(201).json({ 
      message: `${savedCases.length} test cases generated successfully` + (isFallback ? ' (using local fallback)' : ''), 
      data: savedCases,
      isFallback
    });
  } catch (err) {
    console.error('Generate test cases error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// @route POST /api/testcases/parse-document
// @desc Parse functional requirements from document upload
router.post('/parse-document', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { originalname, buffer, mimetype } = req.file;
    let extractedText = '';

    console.log(`Parsing uploaded file: ${originalname} (${mimetype})`);

    // Check file type
    if (mimetype === 'text/plain' || mimetype === 'text/markdown' || originalname.endsWith('.txt') || originalname.endsWith('.md')) {
      extractedText = buffer.toString('utf8');
    } else if (mimetype === 'application/json' || originalname.endsWith('.json')) {
      try {
        const jsonContent = JSON.parse(buffer.toString('utf8'));
        extractedText = typeof jsonContent === 'string' ? jsonContent : JSON.stringify(jsonContent, null, 2);
      } catch (err) {
        extractedText = buffer.toString('utf8');
      }
    } else if (mimetype === 'application/pdf' || originalname.endsWith('.pdf')) {
      try {
        const pdfData = await pdf(buffer);
        extractedText = pdfData.text;
      } catch (pdfError) {
        console.error('PDF parsing error:', pdfError);
        return res.status(422).json({ error: 'Failed to parse PDF document. Ensure it is not password-protected or corrupted.' });
      }
    } else if (
      mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
      originalname.endsWith('.docx')
    ) {
      try {
        const docxResult = await mammoth.extractRawText({ buffer });
        extractedText = docxResult.value;
      } catch (docxError) {
        console.error('Word parsing error:', docxError);
        return res.status(422).json({ error: 'Failed to parse Word document.' });
      }
    } else {
      return res.status(400).json({ error: 'Unsupported file type. Please upload a .txt, .md, .json, .pdf, or .docx file.' });
    }

    // Clean up carriage returns and duplicate newlines
    extractedText = extractedText.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

    if (!extractedText) {
      return res.status(422).json({ error: 'The uploaded file contains no readable text content.' });
    }

    res.json({ text: extractedText });
  } catch (err) {
    console.error('Document parsing server error:', err);
    res.status(500).json({ error: 'Internal server error during document parsing' });
  }
});

// @route GET /api/testcases
// @desc Get all test cases
router.get('/', async (req, res) => {
  try {
    const testCases = await TestCase.find().sort({ createdAt: -1 });
    res.json({ data: testCases });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route PUT /api/testcases/:id
// @desc Update test case status
router.put('/:id', async (req, res) => {
  try {
    // Validate input
    const { error, value } = updateStatusSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.details.map(detail => detail.message) 
      });
    }

    const { status } = value;
    const { id } = req.params;

    let testCase = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      testCase = await TestCase.findByIdAndUpdate(
        id,
        { status },
        { new: true, runValidators: true }
      );
    }

    if (!testCase) {
      testCase = await TestCase.findOneAndUpdate(
        { testCaseId: id },
        { status },
        { new: true, runValidators: true }
      );
    }

    if (!testCase) {
      return res.status(404).json({ error: 'Test case not found' });
    }

    res.json({ data: testCase });
  } catch (err) {
    console.error('Update test case error:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation error', details: Object.values(err.errors).map(e => e.message) });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// @route GET /api/testcases/analytics
// @desc Get dashboard analytics
router.get('/analytics/dashboard', async (req, res) => {
  try {
    const total = await TestCase.countDocuments();
    const high = await TestCase.countDocuments({ riskLevel: 'High' });
    const medium = await TestCase.countDocuments({ riskLevel: 'Medium' });
    const low = await TestCase.countDocuments({ riskLevel: 'Low' });

    res.json({
      data: {
        total,
        high,
        medium,
        low
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route DELETE /api/testcases
// @desc Delete all test cases (for cleanup)
router.delete('/', async (req, res) => {
  try {
    const result = await TestCase.deleteMany({});
    
    res.json({ 
      message: `Deleted ${result.deletedCount} test cases successfully`,
      deletedCount: result.deletedCount
    });
  } catch (err) {
    console.error('Delete all test cases error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// @route DELETE /api/testcases/:id
// @desc Delete a test case
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let testCase = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      testCase = await TestCase.findByIdAndDelete(id);
    }

    if (!testCase) {
      testCase = await TestCase.findOneAndDelete({ testCaseId: id });
    }

    if (!testCase) {
      return res.status(404).json({ error: 'Test case not found' });
    }

    res.json({ 
      message: 'Test case deleted successfully',
      data: testCase 
    });
  } catch (err) {
    console.error('Delete test case error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
