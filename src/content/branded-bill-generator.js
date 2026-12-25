// Global functions as invoked by the HTML elements
function addNewItem() {
  const container = document.getElementById('itemsContainer');
  const div = document.createElement('div');
  div.className = 'invoice-item';
  div.innerHTML = `
    <input type="text" placeholder="Description" class="item-desc" value="Creative Direction & Strategic Retainer">
    <input type="number" placeholder="Qty" class="item-qty" min="0" value="1">
    <input type="number" placeholder="Price" class="item-price" min="0" step="0.01" value="25000">
    <button type="button" class="btn-remove-item" data-bv-onclick="removeItem(this)" title="Remove">&times;</button>
  `;
  container.appendChild(div);
  attachItemEvents(div);
  updateLiveInvoice();
}

function removeItem(btn) {
  const itemRow = btn.closest('.invoice-item');
  const allRows = document.querySelectorAll('#itemsContainer .invoice-item');
  if (allRows.length > 1) {
    itemRow.remove();
    updateLiveInvoice();
  }
}

// Dark / Light Mode Toggle: Updates colors and preview synchronously
function togglePreviewMode() {
  const bgColorInput = document.getElementById('bgColor');
  const fontColorInput = document.getElementById('fontColor');
  const brandColorInput = document.getElementById('brandColor');

  const currentBg = bgColorInput.value.toUpperCase();
  if (currentBg === '#FFFFFF' || currentBg === '#FFF') {
    // Switch to Dark Slate Mode
    bgColorInput.value = '#0E1726';
    fontColorInput.value = '#F8FAFC';
    brandColorInput.value = '#2DD4BF';
  } else {
    // Switch to Light Clean Mode
    bgColorInput.value = '#FFFFFF';
    fontColorInput.value = '#1E293B';
    brandColorInput.value = '#0A7E68';
  }

  updateLiveInvoice();
}

// Exact html2canvas + jsPDF engine with zero bottom white gap
function generatePDF() {
  const loading = document.getElementById('pdfLoading');
  if (loading) loading.style.display = 'block';

  const preview = document.getElementById('invoicePreview');
  const companyName = document.getElementById('companyName').value.trim() || 'Shaynly';
  const invNum = document.getElementById('invoiceNumber').textContent.trim() || '001';
  const cleanFileName = `${companyName.replace(/[^a-zA-Z0-9_-]/g, '_')}_Invoice_${invNum}.pdf`;
  const currentBg = document.getElementById('bgColor').value || '#FFFFFF';

  if (typeof html2canvas === 'function') {
    html2canvas(preview, {
      scale: 2, // 2x high resolution capture for crisp typography
      useCORS: true,
      allowTaint: true,
      backgroundColor: currentBg,
      logging: false,
      windowWidth: 1200
    }).then(canvas => {
      if (window.jspdf && window.jspdf.jsPDF) {
        const { jsPDF } = window.jspdf;
        const imgData = canvas.toDataURL('image/png', 1.0);

        // Calculate proportional dimensions in mm
        const pdfWidth = 210; // Standard A4 width in mm
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        // Custom exact-fit page dimensions to completely eliminate bottom white gap
        const pdf = new jsPDF({
          orientation: 'p',
          unit: 'mm',
          format: [pdfWidth, pdfHeight]
        });

        // Fill background color seamlessly across the entire page
        pdf.setFillColor(currentBg);
        pdf.rect(0, 0, pdfWidth, pdfHeight, 'F');

        // Render invoice image flush with the exact page boundaries
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(cleanFileName);
      } else {
        // Fallback: direct high-res image download
        const link = document.createElement('a');
        link.download = `${cleanFileName.replace('.pdf', '')}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }

      if (loading) loading.style.display = 'none';
    }).catch(err => {
      console.error('html2canvas capture error:', err);
      if (loading) loading.style.display = 'none';
      alert('Unable to capture canvas directly. Opening browser print dialog as fallback.');
      window.print();
    });
  } else {
    if (loading) loading.style.display = 'none';
    window.print();
  }
}

function attachItemEvents(row) {
  row.querySelectorAll('input').forEach(inp => {
    inp.addEventListener('input', updateLiveInvoice);
  });
}

function formatMoney(amount, currencySymbol, decimals) {
  return currencySymbol + amount.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function updateLiveInvoice() {
  // Inputs
  const companyName = document.getElementById('companyName').value || 'Shaynly';
  const brandColor = document.getElementById('brandColor').value || '#0A7E68';
  const fontColor = document.getElementById('fontColor').value || '#1E293B';
  const bgColor = document.getElementById('bgColor').value || '#FFFFFF';

  const currencySelect = document.getElementById('currency');
  const currencySymbol = currencySelect.value;
  const decimals = parseInt(currencySelect.selectedOptions[0].getAttribute('data-decimals') || '2', 10);
  
  const clientName = document.getElementById('clientName').value || 'Client Organization';
  const clientEmail = document.getElementById('clientEmail').value || '';
  const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;
  const discount = parseFloat(document.getElementById('discount').value) || 0;
  const dueDate = document.getElementById('dueDate').value;
  const notes = document.getElementById('notes').value;

  // Update Color Previews (Hex Badges)
  document.getElementById('colorPreview').textContent = brandColor.toUpperCase();
  document.getElementById('fontColorPreview').textContent = fontColor.toUpperCase();
  document.getElementById('bgColorPreview').textContent = bgColor.toUpperCase();

  // Apply colors directly to the invoice preview canvas
  const preview = document.getElementById('invoicePreview');
  preview.style.backgroundColor = bgColor;
  preview.style.color = fontColor;

  document.getElementById('invoiceHeaderElement').style.borderBottomColor = brandColor;
  document.getElementById('previewItemHeader').style.borderBottomColor = brandColor;
  document.getElementById('previewTotalSection').style.borderTopColor = brandColor;

  // Header Details
  document.getElementById('previewCompanyName').textContent = companyName;
  document.getElementById('previewCompanyName').style.color = brandColor;
  document.getElementById('previewClientName').textContent = clientName;

  const emailRow = document.getElementById('clientEmailRow');
  if (clientEmail) {
    emailRow.style.display = 'block';
    document.getElementById('previewClientEmail').textContent = clientEmail;
  } else {
    emailRow.style.display = 'none';
  }

  if (dueDate) {
    const parts = dueDate.split('-');
    if (parts.length === 3) {
      document.getElementById('previewDueDate').textContent = `${parts[2]}/${parts[1]}/${parts[0]}`;
    } else {
      document.getElementById('previewDueDate').textContent = dueDate;
    }
  } else {
    document.getElementById('previewDueDate').textContent = 'Due on Receipt';
  }

  // Items calculation
  const itemsContainer = document.getElementById('itemsContainer');
  const previewItems = document.getElementById('previewItems');
  
  // Clear existing preview rows except header
  const headerRow = document.getElementById('previewItemHeader');
  previewItems.innerHTML = '';
  previewItems.appendChild(headerRow);

  let subtotal = 0;
  const itemRows = itemsContainer.querySelectorAll('.invoice-item');
  
  itemRows.forEach(row => {
    const desc = row.querySelector('.item-desc').value || 'Service Item';
    const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
    const price = parseFloat(row.querySelector('.item-price').value) || 0;
    const itemTotal = qty * price;
    subtotal += itemTotal;

    const rowDiv = document.createElement('div');
    rowDiv.className = 'invoice-item-row';
    rowDiv.style.borderBottomColor = 'rgba(15, 23, 42, 0.1)';
    rowDiv.innerHTML = `
      <span>${bvEsc(desc)} <small style="opacity:0.75; font-family:var(--f-mono);">(${qty} × ${formatMoney(price, currencySymbol, decimals)})</small></span>
      <span class="u-mono" style="font-weight:600;">${formatMoney(itemTotal, currencySymbol, decimals)}</span>
    `;
    previewItems.appendChild(rowDiv);
  });

  // Tax & Discount math
  const taxAmount = (subtotal * taxRate) / 100;
  const discountAmount = (subtotal * discount) / 100;
  const total = Math.max(0, subtotal + taxAmount - discountAmount);

  // Update Summary DOM
  document.getElementById('subtotal').textContent = formatMoney(subtotal, currencySymbol, decimals);
  document.getElementById('taxPercentage').textContent = taxRate;
  document.getElementById('taxAmount').textContent = formatMoney(taxAmount, currencySymbol, decimals);
  document.getElementById('discountPercentage').textContent = discount;
  document.getElementById('discountAmount').textContent = formatMoney(discountAmount, currencySymbol, decimals);
  document.getElementById('previewTotal').textContent = formatMoney(total, currencySymbol, decimals);
  document.getElementById('previewTotal').style.color = brandColor;

  // Notes
  document.getElementById('previewNotes').textContent = notes;
}

// Initial Event Bindings
document.addEventListener('DOMContentLoaded', () => {
  // Input Listeners
  document.getElementById('companyName').addEventListener('input', updateLiveInvoice);
  document.getElementById('brandColor').addEventListener('input', updateLiveInvoice);
  document.getElementById('fontColor').addEventListener('input', updateLiveInvoice);
  document.getElementById('bgColor').addEventListener('input', updateLiveInvoice);
  document.getElementById('currency').addEventListener('change', updateLiveInvoice);
  document.getElementById('clientName').addEventListener('input', updateLiveInvoice);
  document.getElementById('clientEmail').addEventListener('input', updateLiveInvoice);
  document.getElementById('taxRate').addEventListener('input', updateLiveInvoice);
  document.getElementById('discount').addEventListener('input', updateLiveInvoice);
  document.getElementById('dueDate').addEventListener('change', updateLiveInvoice);
  document.getElementById('notes').addEventListener('input', updateLiveInvoice);

  // Initial Item Event Attachments
  document.querySelectorAll('#itemsContainer .invoice-item').forEach(attachItemEvents);

  // Logo Upload Handler
  document.getElementById('logoUpload').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(evt) {
        const logoPreview = document.getElementById('logoPreview');
        logoPreview.src = evt.target.result;
        logoPreview.style.display = 'block';
      };
      reader.readAsDataURL(file);
    }
  });

  // Default Due Date (+15 days)
  const d = new Date();
  d.setDate(d.getDate() + 15);
  document.getElementById('dueDate').value = d.toISOString().split('T')[0];

  // Run initial live calculation
  updateLiveInvoice();
});
