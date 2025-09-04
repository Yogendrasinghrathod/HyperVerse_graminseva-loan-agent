
require('dotenv').config();
const express = require('express');

const cors = require('cors');
const multer = require('multer');
const path = require('path');
const OCRService = require('./services/ocrService');
const fs = require('fs');


const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors()); 
app.use(express.json()); 
app.use(express.static('public'));

let applications = [];
let documents = [];

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });


app.get('/api/health', (req, res) => {
  res.json({ message: 'GraminSeva API Server is running!' });
});

// 2. Mock AI Underwriting Endpoint
// In reality, this would call a Python ML model or an external API.
app.post('/api/underwrite', (req, res) => {
  const applicationData = req.body;
  console.log('Underwriting application:', applicationData);

  
  setTimeout(() => {
    // Mock AI Decision Logic
    // Example: Approve if monthly income is over ₹10,000
    const income = parseFloat(applicationData.monthlyIncome) || 0;
    const loanAmount = parseFloat(applicationData.loanAmount) || 0;

    let decision = 'rejected';
    let reason = 'Insufficient income';
    let approvedAmount = 0;
    let interestRate = 0;

    if (income > 10000 && loanAmount <= income * 3) {
      decision = 'approved';
      reason = 'Congratulations! Your application is approved.'; 
      approvedAmount = Math.min(loanAmount, 50000); // Cap for demo
      interestRate = 14.5;
    }

    // Simulate a risk score (0-1000)
    const riskScore = Math.floor(Math.random() * (800 - 300 + 1)) + 300;

    const underwritingResult = {
      decision,
      riskScore,
      approvedAmount,
      interestRate,
      reason,
    };

    // Save the application and decision (to memory for now)
    const fullApplication = { id: Date.now(), ...applicationData, ...underwritingResult };
    applications.push(fullApplication);

    res.json(underwritingResult);
  }, 2000); // Simulate a 2-second delay
});

// 3. Document Upload Endpoint (for DocAssist LLM feature)
//  this would call an OCR service and an LLM for extraction.
app.post('/api/upload-doc', upload.single('document'), async(req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  
  console.log('File uploaded:', req.file);
  
  try {
    // Process the document with OCR
    const ocrResult = await OCRService.processDocument(req.file.path);
    
    if (!ocrResult.success) {
      return res.status(500).json({ error: 'Failed to process document: ' + ocrResult.error });
    }

    console.log('Parsed Data:', ocrResult.parsedData);

    
    const docInfo = {
      id: Date.now(),
      filename: req.file.filename,
      originalName: req.file.originalname,
      extractedText: ocrResult.extractedText,
      extractedData: ocrResult.parsedData,
      uploadedAt: new Date()
    };
    documents.push(docInfo);

    fs.unlinkSync(req.file.path);

    res.json({
      message: 'File processed successfully.',
      extractedData: ocrResult.parsedData,
      rawText: ocrResult.extractedText 
    });

  } catch (error) {
    console.error('Document processing error:', error);
    res.status(500).json({ error: 'Internal server error during document processing' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});