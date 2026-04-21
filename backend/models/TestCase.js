const mongoose = require('mongoose');

const TestCaseSchema = new mongoose.Schema({
  testCaseId: {
    type: String,
    required: true,
    unique: true,
  },
  moduleName: {
    type: String,
    required: true,
  },
  scenario: {
    type: String,
    required: true,
  },
  expectedResult: {
    type: String,
    required: true,
  },
  riskLevel: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    required: true,
  },
  status: {
    type: String,
    enum: ['Passed', 'Failed', 'Not Executed'],
    default: 'Not Executed',
  },
}, { timestamps: true });

module.exports = mongoose.model('TestCase', TestCaseSchema);
