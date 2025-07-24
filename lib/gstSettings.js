/**
 * Utility functions for GST settings
 */

// Fetch GST settings from the API
export async function fetchGSTSettings() {
  try {
    const response = await fetch('/api/settings/tax');
    const data = await response.json();
    
    if (!data.success) {
      console.error('Error fetching GST settings:', data.message);
      // Return defaults on error
      return {
        gst_rate: 0.18,
        gst_enabled: true,
        company_gstin: ''
      };
    }
    
    return data.data;
  } catch (error) {
    console.error('Error fetching GST settings:', error);
    // Return defaults on error
    return {
      gst_rate: 0.18,
      gst_enabled: true,
      company_gstin: ''
    };
  }
}

// Calculate GST amount for a given price
export function calculateGST(price, gstRate = 0.18, gstEnabled = true) {
  if (!gstEnabled || !price) {
    return 0;
  }
  
  return parseFloat(price) * parseFloat(gstRate);
}

// Calculate total price including GST
export function calculateTotalWithGST(price, gstRate = 0.18, gstEnabled = true) {
  if (!price) {
    return 0;
  }
  
  const basePrice = parseFloat(price);
  
  if (!gstEnabled) {
    return basePrice;
  }
  
  const gstAmount = basePrice * parseFloat(gstRate);
  return basePrice + gstAmount;
}

// Format price with currency symbol
export function formatPrice(price, currencySymbol = '₹') {
  return `${currencySymbol}${parseFloat(price).toFixed(2)}`;
} 