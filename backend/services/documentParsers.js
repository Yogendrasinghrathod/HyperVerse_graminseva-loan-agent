class DocumentParsers {
  static parseAadhaarText(text) {
    const lines = text.split('\n').filter(line => line.trim());
    let data = { name: '', dob: '', address: '', aadhaarNumber: '' };

    lines.forEach(line => {
      // Aadhaar number detection (12 digits in groups of 4)
      const aadhaarMatch = line.match(/(\d{4}\s?\d{4}\s?\d{4})/);
      if (aadhaarMatch) {
        data.aadhaarNumber = aadhaarMatch[0].replace(/\s/g, '');
      }

      // Name usually appears before DOB in Aadhaar
      if (line.match(/[A-Z][a-z]+\s+[A-Z][a-z]+/)) {
        data.name = line.trim();
      }

      // Date of birth detection
      const dobMatch = line.match(/(\d{2}\/\d{2}\/\d{4})|(\d{2}-\d{2}-\d{4})/);
      if (dobMatch) {
        data.dob = dobMatch[0];
      }

      // Address detection (multi-line pattern)
      if (line.match(/[A-Za-z\s]+, [A-Za-z\s]+, [A-Za-z\s]+/)) {
        data.address = line.trim();
      }
    });

    return data;
  }

  static parseBankStatementText(text) {
    const lines = text.split('\n').filter(line => line.trim());
    let data = { monthlyIncome: '', accountNumber: '' };

    let totalCredits = 0;
    let creditCount = 0;

    lines.forEach(line => {
      // Look for salary credits or regular income patterns
      if (line.toLowerCase().includes('salary') || 
          line.toLowerCase().includes('credit') ||
          line.match(/[A-Z]+/) && line.match(/\d{3,}/)) {
        
        const amountMatch = line.match(/(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/);
        if (amountMatch) {
          const amount = parseFloat(amountMatch[0].replace(/,/g, ''));
          totalCredits += amount;
          creditCount++;
        }
      }

      // Account number detection
      const accMatch = line.match(/\d{9,18}/);
      if (accMatch && accMatch[0].length >= 9) {
        data.accountNumber = accMatch[0];
      }

      // Look for income patterns
      if (line.toLowerCase().includes('income') || line.toLowerCase().includes('salary')) {
        const incomeMatch = line.match(/\d+/);
        if (incomeMatch) {
          data.monthlyIncome = incomeMatch[0];
        }
      }
    });

    // Calculate average monthly income if we found multiple credits
    if (creditCount > 0 && totalCredits > 0) {
      data.monthlyIncome = Math.round(totalCredits / creditCount).toString();
    }

    return data;
  }

  static detectDocumentType(text) {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('aadhaar') || 
        lowerText.includes('unique identification') ||
        lowerText.includes('government of india')) {
      return 'aadhaar';
    }
    
    if (lowerText.includes('bank') || 
        lowerText.includes('statement') ||
        lowerText.includes('account')) {
      return 'bank_statement';
    }
    
    return 'unknown';
  }

  static parseExtractedText(text) {
    // Fallback basic parser
    const lines = text.split('\n').filter(line => line.trim());
    
    let parsedData = {
      name: '',
      dob: '',
      address: '',
      monthlyIncome: '',
      aadhaarNumber: ''
    };

    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      
      // Look for name patterns
      if (lowerLine.includes('name') || lowerLine.includes('naam')) {
        parsedData.name = line.split(':')[1]?.trim() || line.replace(/name/gi, '').trim();
      }
      
      // Look for date of birth patterns
      if (lowerLine.includes('dob') || lowerLine.includes('date of birth') || lowerLine.includes('janam tithi')) {
        parsedData.dob = line.split(':')[1]?.trim() || line.replace(/dob|date of birth|janam tithi/gi, '').trim();
      }
      
      // Look for address patterns
      if (lowerLine.includes('address') || lowerLine.includes('pata')) {
        parsedData.address = line.split(':')[1]?.trim() || line.replace(/address|pata/gi, '').trim();
      }
      
      // Look for income patterns
      if (lowerLine.includes('income') || lowerLine.includes('aamdani') || lowerLine.includes('salary')) {
        const incomeMatch = line.match(/\d+/);
        if (incomeMatch) {
          parsedData.monthlyIncome = incomeMatch[0];
        }
      }
      
      // Look for Aadhaar number patterns (12 digits)
      const aadhaarMatch = line.match(/\d{4}\s?\d{4}\s?\d{4}/);
      if (aadhaarMatch) {
        parsedData.aadhaarNumber = aadhaarMatch[0].replace(/\s/g, '');
      }
    });

    return parsedData;
  }

  static parseDocument(text) {
    const docType = this.detectDocumentType(text);
    
    switch (docType) {
      case 'aadhaar':
        return this.parseAadhaarText(text);
      case 'bank_statement':
        return this.parseBankStatementText(text);
      default:
        return this.parseExtractedText(text); // Use the fallback parser
    }
  }
}

module.exports = DocumentParsers;