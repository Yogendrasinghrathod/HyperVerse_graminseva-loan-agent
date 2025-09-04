import { useState } from 'react'

function App() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [decision, setDecision] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    loanAmount: '',
    monthlyIncome: '',
    aadhaarNumber: '',
  });
  const [extractedData, setExtractedData] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('document', file);

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/upload-doc', {
        method: 'POST',
        body: uploadData,
      });
      const result = await response.json();
      console.log('Extraction result:', result);

      if (result.extractedData) {
        setExtractedData(result.extractedData);
        setFormData(prevData => ({
          ...prevData,
          fullName: result.extractedData.name || prevData.fullName,
          monthlyIncome: result.extractedData.monthlyIncome || prevData.monthlyIncome,
        }));
        alert('Document scanned successfully! Form fields have been auto-filled.');
        setStep(3);
      }
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const submitApplication = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/underwrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      console.log('Underwriting result:', result);
      setDecision(result);
      setStep(4);
    } catch (error) {
      console.error('Submission failed:', error);
      alert('Application submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-8 px-4">
      <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">GraminSeva Loan</h1>
        <p className="text-sm text-center text-gray-600 mb-6">Simple and fast loans for everyone.</p>

        {(step === 1 || step === 2) && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Enter your full name"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Desired Loan Amount (₹)</label>
              <input
                type="number"
                name="loanAmount"
                value={formData.loanAmount}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="e.g., 25000"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Monthly Income (₹)</label>
              <input
                type="number"
                name="monthlyIncome"
                value={formData.monthlyIncome}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="e.g., 18000"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Aadhaar Number</label>
              <input
                type="text"
                name="aadhaarNumber"
                value={formData.aadhaarNumber}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Enter 12-digit Aadhaar"
              />
            </div>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500"> OR </span>
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-600 mb-3">Save time! Upload your documents to auto-fill.</p>
              <label className="flex flex-col items-center p-4 border-2 border-dashed border-blue-300 rounded-md cursor-pointer bg-blue-50 hover:bg-blue-100">
                {loading ? (
                  <span>Processing Document...</span>
                ) : (
                  <>
                    <svg className="w-8 h-8 mb-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                    </svg>
                    <span className="text-blue-600 font-medium">Upload Aadhaar or Bank Statement</span>
                    <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
                  </>
                )}
              </label>
            </div>

            <button
              onClick={() => setStep(3)}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? 'Please Wait...' : 'Review Application'}
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Review Your Application</h2>
            <div className="bg-gray-50 p-4 rounded-md">
              <p><strong>Name:</strong> {formData.fullName}</p>
              <p><strong>Loan Amount:</strong> ₹{formData.loanAmount}</p>
              <p><strong>Monthly Income:</strong> ₹{formData.monthlyIncome}</p>
              <p><strong>Aadhaar:</strong> {formData.aadhaarNumber}</p>
            </div>
            {extractedData && <p className="text-sm text-green-600">✓ Form was auto-filled using our AI tool.</p>}
            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-gray-300 text-gray-800 py-3 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Edit
              </button>
              <button
                onClick={submitApplication}
                disabled={loading}
                className="flex-1 bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Agree & Submit'}
              </button>
            </div>
          </div>
        )}

        {step === 4 && decision && (
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold">Decision: <span className={decision.decision === 'approved' ? 'text-green-600' : 'text-red-600'}>{decision.decision.toUpperCase()}</span></h2>
            
            {decision.decision === 'approved' ? (
              <>
                <div className="bg-green-100 p-4 rounded-md">
                  <p className="text-green-800"><strong>Approved Amount:</strong> ₹{decision.approvedAmount}</p>
                  <p className="text-green-800"><strong>Interest Rate:</strong> {decision.interestRate}%</p>
                </div>
                <p className="text-gray-600">Your funds will be disbursed shortly to your bank account.</p>
              </>
            ) : (
              <>
                <div className="bg-red-100 p-4 rounded-md">
                  <p className="text-red-800"><strong>Reason:</strong> {decision.reason}</p>
                  <p className="text-red-800"><strong>Risk Score:</strong> {decision.riskScore}</p>
                </div>
                <p className="text-gray-600">Please try again with a different amount or contact support.</p>
              </>
            )}
            <button
              onClick={() => { setStep(1); setDecision(null); setFormData({ fullName: '', loanAmount: '', monthlyIncome: '', aadhaarNumber: '' }); }}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Start New Application
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default App