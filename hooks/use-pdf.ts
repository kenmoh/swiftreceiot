// hooks/usePdf.ts
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { File } from 'expo-file-system';
import { Receipt } from '@/db/schema';

const generatePdfHtml = (receipt: Receipt): string => {
  const isDark = false; // You can pass this as a parameter if needed
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { 
      margin: 0; 
      padding: 0; 
      box-sizing: border-box; 
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif;
      padding: 40px 30px;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.6;
    }
    
    .container {
      max-width: 800px;
      margin: 0 auto;
    }
    
    /* Header Section */
    .header {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
      padding: 32px;
      border-radius: 16px;
      margin-bottom: 32px;
      box-shadow: 0 10px 40px rgba(59, 130, 246, 0.3);
    }
    
    .receipt-label {
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 2px;
      opacity: 0.9;
      margin-bottom: 8px;
    }
    
    .vendor {
      font-size: 36px;
      font-weight: 800;
      margin-bottom: 12px;
      letter-spacing: -0.5px;
    }
    
    .meta-info {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
      margin-top: 16px;
      opacity: 0.95;
    }
    
    .meta-item {
      background: rgba(255, 255, 255, 0.2);
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
    }
    
    /* Items Section */
    .section-title {
      font-size: 20px;
      font-weight: 700;
      color: #1e293b;
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 3px solid #3b82f6;
    }
    
    .items-container {
      background: #f8fafc;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
    }
    
    .items {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
    }
    
    .items thead {
      background: #e2e8f0;
    }
    
    .items th {
      padding: 14px 16px;
      text-align: left;
      font-weight: 700;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #475569;
      border-bottom: 2px solid #cbd5e1;
    }
    
    .items th:first-child {
      border-top-left-radius: 8px;
    }
    
    .items th:last-child {
      border-top-right-radius: 8px;
      text-align: right;
    }
    
    .items td {
      padding: 14px 16px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 15px;
      background: white;
    }
    
    .items tbody tr:last-child td {
      border-bottom: none;
    }
    
    .items tbody tr:last-child td:first-child {
      border-bottom-left-radius: 8px;
    }
    
    .items tbody tr:last-child td:last-child {
      border-bottom-right-radius: 8px;
    }
    
    .items td:last-child,
    .items th:nth-child(3),
    .items th:nth-child(4) {
      text-align: right;
    }
    
    .item-name {
      font-weight: 600;
      color: #1e293b;
    }
    
    .item-qty {
      color: #64748b;
    }
    
    .item-price {
      color: #475569;
      font-weight: 500;
    }
    
    .item-total {
      color: #3b82f6;
      font-weight: 700;
      font-size: 16px;
    }
    
    /* Summary Section */
    .summary {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
      padding: 24px 32px;
      border-radius: 12px;
      margin-bottom: 24px;
      box-shadow: 0 8px 32px rgba(59, 130, 246, 0.25);
    }
    
    .summary-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .summary-label {
      font-size: 18px;
      font-weight: 600;
      opacity: 0.95;
    }
    
    .summary-amount {
      font-size: 42px;
      font-weight: 800;
      letter-spacing: -1px;
    }
    
    /* Note Section */
    .note-section {
      background: #fef3c7;
      border-left: 5px solid #f59e0b;
      padding: 20px 24px;
      border-radius: 8px;
      margin-bottom: 32px;
    }
    
    .note-title {
      font-size: 14px;
      font-weight: 700;
      color: #92400e;
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .note-content {
      font-style: italic;
      color: #78350f;
      font-size: 15px;
      line-height: 1.6;
    }
    
    /* Footer */
    .footer {
      margin-top: 40px;
      padding-top: 24px;
      border-top: 2px dashed #cbd5e1;
      text-align: center;
    }
    
    .footer-content {
      font-size: 12px;
      color: #94a3b8;
      line-height: 1.8;
    }
    
    .footer-highlight {
      color: #3b82f6;
      font-weight: 600;
    }
    
    /* Print Styles */
    @media print {
      body {
        padding: 20px;
      }
      
      .header,
      .summary {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <div class="receipt-label">RECEIPT</div>
      <div class="vendor">${receipt.vendor}</div>
      <div class="meta-info">
        <div class="meta-item">📅 ${new Date(receipt.date).toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })}</div>
        <div class="meta-item">🛍️ ${receipt.items.length} ${receipt.items.length === 1 ? 'Item' : 'Items'}</div>
        ${receipt.id ? `<div class="meta-item">#${receipt.id}</div>` : ''}
      </div>
    </div>
    
    <!-- Items Section -->
    <div class="items-container">
      <div class="section-title">Items Purchased</div>
      <table class="items">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${receipt.items.map(item => `
            <tr>
              <td class="item-name">${item.name || 'Unnamed Item'}</td>
              <td class="item-qty">${item.qty}</td>
              <td class="item-price">₦${Number(item.price).toFixed(2)}</td>
              <td class="item-total">₦${(item.qty * item.price).toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    
    <!-- Total Summary -->
    <div class="summary">
      <div class="summary-content">
        <div class="summary-label">TOTAL AMOUNT</div>
        <div class="summary-amount">₦${receipt.amount.toFixed(2)}</div>
      </div>
    </div>
    
    <!-- Note Section -->
    ${receipt.note ? `
      <div class="note-section">
        <div class="note-title">📝 Note</div>
        <div class="note-content">${receipt.note}</div>
      </div>
    ` : ''}
    
    <!-- Footer -->
    <div class="footer">
      <div class="footer-content">
        Generated on ${new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}<br>
        <span class="footer-highlight">Offline Receipt Management System</span> • Powered by Your SwiftInvoice
      </div>
    </div>
  </div>
</body>
</html>
`;
};

export const usePdf = () => {
  const generateAndShare = async (receipt: Receipt) => {
    try {
      // Validate receipt data
      if (!receipt || !receipt.vendor || !receipt.items || receipt.items.length === 0) {
        throw new Error('Invalid receipt data');
      }

      // Generate HTML
      const html = generatePdfHtml(receipt);
      
      // Create safe filename
      const safeVendorName = receipt.vendor.replace(/[^a-z0-9]/gi, '_').substring(0, 30);
      const dateStr = new Date(receipt.date).toISOString().slice(0, 10);
      const fileName = `Receipt_${safeVendorName}_${dateStr}.pdf`;
      
      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        throw new Error('Sharing is not available on this device');
      }

      // Generate PDF
      const { uri } = await Print.printToFileAsync({
        html,
        base64: false,
      });

      // Verify file was created using new File API
      try {
        const file = new File(uri);
        const exists = await file.exists();
        if (!exists) {
          throw new Error('PDF file was not created');
        }
      } catch (fileError) {
        console.warn('Could not verify file existence:', fileError);
        // Continue anyway - the file might exist even if verification failed
      }

      // Share the PDF
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `Receipt - ${receipt.vendor}`,
        UTI: 'com.adobe.pdf',
      });

      return true;
    } catch (e) {
      
      
      // Provide more specific error messages
      if (e instanceof Error) {
        if (e.message.includes('rejected') || e.message.includes('writing')) {
          throw new Error('Could not save PDF. Please check storage permissions.');
        } else if (e.message.includes('Sharing')) {
          throw new Error('Could not share PDF. Please try again.');
        }
        throw e;
      }
      
      throw new Error('Failed to generate PDF. Please try again.');
    }
  };

  return { generateAndShare };
};