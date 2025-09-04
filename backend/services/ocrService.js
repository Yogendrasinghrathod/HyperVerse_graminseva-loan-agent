const Tesseract = require('tesseract.js');
const DocumentParsers = require('./documentParsers');

class OCRService {
  static async extractTextFromImage(imagePath) {
    try {
      console.log('Starting OCR processing for:', imagePath);
      
      const result = await Tesseract.recognize(
        imagePath,
        'eng', // Language: English
        { 
          logger: m => console.log(m.status) // Optional: log progress
        }
      );

      console.log('OCR Result:', result.data.text);
      return result.data.text;
    } catch (error) {
      console.error('OCR Error:', error);
      throw new Error('Failed to process document image');
    }
  }

  static async processDocument(imagePath) {
    try {
      const extractedText = await this.extractTextFromImage(imagePath);
      const parsedData = DocumentParsers.parseDocument(extractedText);
      
      console.log('Detected document type and parsed data:', parsedData);
      
      return {
        success: true,
        extractedText: extractedText,
        parsedData: parsedData,
        documentType: DocumentParsers.detectDocumentType(extractedText)
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = OCRService;