const express = require('express');
const router = express.Router();
const TestCase = require('../models/TestCase');
const Groq = require('groq-sdk');
const Joi = require('joi');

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

    // Check if API key is configured
    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({ error: 'AI service not configured' });
    }

    const riskLevel = calculateRiskLevel(functionalRequirement);

    let generatedCases = [];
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

      console.log('Sending prompt to Groq API...');
      
      const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'llama-3.1-8b-instant',
        temperature: 0.2,
      });

      const aiResponse = chatCompletion.choices[0]?.message?.content || '[]';
      console.log('Raw AI Response:', aiResponse);
      
      // Clean up potential markdown formatting if LLM failed to follow strict instructions
      const cleanedResponse = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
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
      return res.status(500).json({ 
        error: 'Failed to generate test cases. Please check the server logs for details.',
        details: apiError.message 
      });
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
      message: `${savedCases.length} test cases generated successfully`, 
      data: savedCases 
    });
  } catch (err) {
    console.error('Generate test cases error:', err);
    res.status(500).json({ error: 'Internal server error' });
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

    // Validate MongoDB ObjectId
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid test case ID format' });
    }

    const testCase = await TestCase.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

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

// @route DELETE /api/testcases/:id
// @desc Delete a test case
router.delete('/:id', async (req, res) => {
  try {
    // Validate MongoDB ObjectId
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid test case ID format' });
    }

    const testCase = await TestCase.findByIdAndDelete(req.params.id);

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

module.exports = router;
