const PDFDocument = require('pdfkit');
const { Op } = require('sequelize');
const cloudinary = require('../../config/cloudinary');

const {
  Invoice,
  Order,
  OrderItem,
  User,
} = require('../../models');

const COLORS = {
  maroon: '#570817',
  darkMaroon: '#430510',
  gold: '#E8C77A',
  cream: '#F7F6EF',
  lightCream: '#F0EEE3',
  white: '#FFFFFF',
  black: '#202020',
  grey: '#666666',
  border: '#D7D4C9',
};

const PAGE = {
  width: 595.28,
  height: 841.89,
  margin: 25,
};

const COMPANY = {
  name: process.env.INVOICE_COMPANY_NAME || 'BIXZO',
  tagline:
    process.env.INVOICE_TAGLINE ||
    'Good Food Brings People Together',
  categories:
    process.env.INVOICE_BRAND_LINE ||
    'S N A C K S   •   B O X E S   •   L I V E   C O U N T E R S',
  phone: process.env.INVOICE_PHONE || '+91 98765 43210',
  email: process.env.INVOICE_EMAIL || 'hello@bixzo.in',
  website: process.env.INVOICE_WEBSITE || 'www.bixzo.in',
  instagram: process.env.INVOICE_INSTAGRAM || '@bixzo',
  gstNumber: process.env.INVOICE_GST_NUMBER || '',
  state: process.env.INVOICE_STATE || '',
  stateCode: process.env.INVOICE_STATE_CODE || '',
  bankName: process.env.INVOICE_BANK_NAME || '',
  accountNumber: process.env.INVOICE_BANK_ACCOUNT || '',
  ifsc: process.env.INVOICE_BANK_IFSC || '',
  upi: process.env.INVOICE_UPI || '',
  paymentTerms:
    process.env.INVOICE_PAYMENT_TERMS ||
    'As per agreed payment terms',
};

const FONTS = {
  regular: 'Helvetica',
  bold: 'Helvetica-Bold',
  serif: 'Times-Bold',
  script: 'Times-Italic',
};

const money = (value) => {
  const amount = Number(value || 0);

  return amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatDate = (value) => {
  if (!value) return '-';

  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const textValue = (value, fallback = '-') => {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  return String(value);
};

const getAddressLines = (address = {}) => {
  if (typeof address === 'string') {
    return [address];
  }

  return [
    address.company_name || address.name,
    address.delivery_address || address.address_line1 || address.address_line,
    address.apartment || address.address_line2,
    address.landmark ? `Landmark: ${address.landmark}` : null,
    [
      address.delivery_city || address.city,
      address.postal_code || address.pincode,
    ]
      .filter(Boolean)
      .join(' - '),
    [
      address.state,
      address.country || 'India',
    ]
      .filter(Boolean)
      .join(', '),
    [address.mobile_number || address.phone, address.email]
      .filter(Boolean)
      .join(' | '),
    address.gst_number ? `GST No: ${address.gst_number}` : null,
  ].filter(Boolean);
};

const numberToWords = (number) => {
  const ones = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];

  const tens = [
    '',
    '',
    'Twenty',
    'Thirty',
    'Forty',
    'Fifty',
    'Sixty',
    'Seventy',
    'Eighty',
    'Ninety',
  ];

  const convertBelowThousand = (num) => {
    let result = '';

    if (num >= 100) {
      result += `${ones[Math.floor(num / 100)]} Hundred `;
      num %= 100;
    }

    if (num >= 20) {
      result += `${tens[Math.floor(num / 10)]} `;
      num %= 10;
    }

    if (num > 0) {
      result += `${ones[num]} `;
    }

    return result.trim();
  };

  const convertIndianNumber = (num) => {
    if (num === 0) return 'Zero';

    let result = '';

    const crore = Math.floor(num / 10000000);
    num %= 10000000;

    const lakh = Math.floor(num / 100000);
    num %= 100000;

    const thousand = Math.floor(num / 1000);
    num %= 1000;

    if (crore) {
      result += `${convertBelowThousand(crore)} Crore `;
    }

    if (lakh) {
      result += `${convertBelowThousand(lakh)} Lakh `;
    }

    if (thousand) {
      result += `${convertBelowThousand(thousand)} Thousand `;
    }

    if (num) {
      result += `${convertBelowThousand(num)} `;
    }

    return result.trim();
  };

  const rounded = Number(number || 0);
  const rupees = Math.floor(rounded);
  const paise = Math.round((rounded - rupees) * 100);

  let words = `Rupees ${convertIndianNumber(rupees)}`;

  if (paise > 0) {
    words += ` and ${convertIndianNumber(paise)} Paise`;
  }

  return `${words} Only.`;
};

const getPublicBaseUrl = () => {
  const configured =
    process.env.BACKEND_URL ||
    process.env.API_URL ||
    process.env.APP_URL ||
    '';

  if (configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }

  return `http://localhost:${process.env.PORT || 5000}`;
};

const buildPublicInvoiceUrl = (invoiceNumber, baseUrl = null) => {
  const root = (baseUrl || getPublicBaseUrl()).replace(/\/+$/, '');
  return `${root}/api/v1/invoices/public/${encodeURIComponent(invoiceNumber)}.pdf`;
};

const getInvoiceNumber = () => {
  const date = new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, '');

  return `${process.env.INVOICE_PREFIX || 'BIXZO'}-${date}-${Date.now()}`;
};

const font = (doc, name) => {
  doc.font(FONTS[name] || FONTS.regular);
};

const drawText = (
  doc,
  text,
  x,
  y,
  width,
  options = {}
) => {
  const {
    size = 8,
    color = COLORS.black,
    weight = 'regular',
    align = 'left',
    ...rest
  } = options;

  font(doc, weight);

  doc
    .fontSize(size)
    .fillColor(color)
    .text(textValue(text, ''), x, y, {
      width,
      align,
      ...rest,
    });
};

const drawLine = (doc, x1, y1, x2, y2, color = COLORS.border, width = 0.5) => {
  doc
    .save()
    .strokeColor(color)
    .lineWidth(width)
    .moveTo(x1, y1)
    .lineTo(x2, y2)
    .stroke()
    .restore();
};

const drawRoundedBox = (
  doc,
  x,
  y,
  width,
  height,
  fill = COLORS.cream,
  stroke = null
) => {
  doc.save();

  doc
    .roundedRect(x, y, width, height, 3)
    .fillColor(fill)
    .fill();

  if (stroke) {
    doc
      .roundedRect(x, y, width, height, 3)
      .lineWidth(0.6)
      .strokeColor(stroke)
      .stroke();
  }

  doc.restore();
};

const drawCircleIcon = (doc, x, y, radius = 12) => {
  doc
    .save()
    .circle(x, y, radius)
    .fillColor(COLORS.maroon)
    .fill()
    .circle(x, y, radius * 0.32)
    .fillColor(COLORS.white)
    .fill()
    .restore();
};

const drawHeader = (doc, order, invoiceNumber, issuedAt = null) => {
  const headerHeight = 145;

  doc
    .rect(0, 0, PAGE.width, headerHeight)
    .fillColor(COLORS.darkMaroon)
    .fill();

drawText(doc, 'BIXZO', 38, 27, 285, {
    size: 55,
    color: COLORS.gold,
    weight: 'serif',
  });

  drawText(doc, COMPANY.categories, 39, 91, 285, {
    size: 6.5,
    color: COLORS.white,
    weight: 'bold',
  });

  drawText(doc, COMPANY.tagline, 39, 111, 300, {
    size: 13,
    color: COLORS.white,
    weight: 'script',
  });

  drawLine(
    doc,
    351,
    20,
    351,
    125,
    COLORS.gold,
    0.8
  );

  drawText(doc, 'TAX INVOICE', 379, 24, 190, {
    size: 20,
    color: COLORS.white,
    weight: 'bold',
  });

  const billingAddress = order.billing_address || {};

  const invoiceDetails = [
    ['Invoice No', invoiceNumber],
    ['Invoice Date', formatDate(issuedAt || new Date())],
    ['Order No', order.order_number],
    ['PO No', order.po_number || '-'],
    ['GST No', COMPANY.gstNumber || '-'],
    [
      'State',
      COMPANY.state
        ? `${COMPANY.state}${COMPANY.stateCode ? ` (${COMPANY.stateCode})` : ''}`
        : textValue(billingAddress.state),
    ],
  ];

  let y = 57;

  invoiceDetails.forEach(([label, value]) => {
    drawText(doc, label, 379, y, 72, {
      size: 8.5,
      color: COLORS.white,
    });

    drawText(doc, ':', 450, y, 8, {
      size: 8.5,
      color: COLORS.white,
    });

    drawText(doc, value, 460, y, 120, {
      size: 8.2,
      color: COLORS.white,
    });

    y += 15;
  });
};

const drawAddressPanel = (
  doc,
  x,
  y,
  width,
  title,
  address
) => {
  drawRoundedBox(
    doc,
    x,
    y,
    width,
    143,
    COLORS.lightCream
  );

  drawCircleIcon(doc, x + 19, y + 20);

  drawText(doc, title, x + 35, y + 13, width - 45, {
    size: 10,
    color: COLORS.maroon,
    weight: 'bold',
  });

  const lines = getAddressLines(address);

  let lineY = y + 40;

  lines.forEach((line, index) => {
    drawText(doc, line, x + 13, lineY, width - 24, {
      size: index === 0 ? 8.7 : 8.2,
      color: COLORS.black,
      weight: index === 0 ? 'bold' : 'regular',
    });

    lineY += index === 0 ? 17 : 15;
  });
};

const drawOrderInfo = (doc, order, x, y, width) => {
  const shipping = order.shipping_address || {};

  const details = [
    [
      'Delivery Date',
      formatDate(order.delivery_date || shipping.delivery_date || order.event_date || shipping.event_date),
    ],
    [
      'Time Slot',
      order.delivery_time_slot || shipping.time_slot || '-',
    ],
    [
      'Payment',
      `${order.payment_method || '-'} (${order.payment_status || 'PENDING'})`,
    ],
    [
      'Contact Person',
      [
        order.contact_person || shipping.contact_person || shipping.name,
        order.contact_phone || shipping.contact_phone || shipping.mobile_number || shipping.phone,
      ]
        .filter(Boolean)
        .join('  |  ') || '-',
    ],
  ];

  let rowY = y + 13;

  details.forEach(([label, value]) => {
    drawCircleIcon(doc, x + 15, rowY + 9);

    drawText(doc, label, x + 38, rowY, width - 42, {
      size: 8.5,
      color: COLORS.maroon,
      weight: 'bold',
    });

    drawText(doc, value, x + 38, rowY + 13, width - 42, {
      size: 7.8,
      color: COLORS.black,
    });

    rowY += 39;
  });
};

const drawItemsTable = (doc, items, startY) => {
  const x = PAGE.margin;
  const widths = [42, 168, 110, 48, 82, 95];

  const headers = [
    'S. No.',
    'Item Description',
    'Category',
    'Qty',
    'Unit Price (Rs.)',
    'Amount (Rs.)',
  ];

  const tableWidth = widths.reduce((sum, value) => sum + value, 0);
  const headerHeight = 25;
  const rowHeight = 25;

  let currentX = x;

doc
    .rect(x, startY, tableWidth, headerHeight)
    .fillColor(COLORS.maroon)
    .fill();

  headers.forEach((header, index) => {
    drawText(doc, header, currentX + 3, startY + 8, widths[index] - 6, {
      size: 7.5,
      color: COLORS.white,
      weight: 'bold',
      align: index === 1 || index === 2 ? 'left' : 'center',
    });

    if (index > 0) {
      drawLine(
        doc,
        currentX,
        startY,
        currentX,
        startY + headerHeight,
        '#FFFFFF',
        0.4
      );
    }

    currentX += widths[index];
  });

  let y = startY + headerHeight;

  items.forEach((item, index) => {
    const values = [
      String(index + 1),
      item.product_name || '-',
      item.item_snapshot?.category ||
        item.item_snapshot?.category_name ||
        '-',
      String(item.quantity || 0),
      money(item.unit_price),
      money(item.line_total),
    ];

    let cellX = x;

    doc
      .rect(x, y, tableWidth, rowHeight)
      .fillColor(index % 2 === 0 ? COLORS.cream : '#FBFAF6')
      .fill();

    values.forEach((value, cellIndex) => {
      drawText(
        doc,
        value,
        cellX + 5,
        y + 8,
        widths[cellIndex] - 10,
        {
          size: cellIndex === 1 ? 7.6 : 7.3,
          color: COLORS.black,
          align:
            cellIndex === 1 || cellIndex === 2
              ? 'left'
              : 'center',
          ellipsis: true,
        }
      );

      drawLine(
        doc,
        cellX,
        y,
        cellX,
        y + rowHeight,
        COLORS.border,
        0.45
      );

      cellX += widths[cellIndex];
    });

    drawLine(
      doc,
      x,
      y + rowHeight,
      x + tableWidth,
      y + rowHeight,
      COLORS.border,
      0.45
    );

    y += rowHeight;
  });

doc
    .rect(x, startY, tableWidth, y - startY)
    .lineWidth(0.5)
    .strokeColor(COLORS.border)
    .stroke();

  return {
    bottom: y,
    width: tableWidth,
  };
};

const drawTotals = (doc, order, y) => {
  const x = 310;
  const width = 260;
  const rowHeight = 24;

  const taxAmount = Number(order.tax_amount || 0);

const breakdown = order.tax_breakdown || {};

  const taxRows = breakdown.igst
    ? [['IGST', Number(breakdown.igst)]]
    : [
        ['CGST (2.5%)', Number(breakdown.cgst ?? taxAmount / 2)],
        ['SGST (2.5%)', Number(breakdown.sgst ?? taxAmount / 2)],
      ];

  const rows = [
    ['Sub Total', Number(order.subtotal || 0)],
    ...(Number(order.discount_amount || 0) > 0
      ? [['Discount', -Number(order.discount_amount)]]
      : []),
    ...taxRows,
    ...(Number(order.shipping_amount || 0) > 0
      ? [['Shipping', Number(order.shipping_amount)]]
      : []),
  ];

  rows.forEach(([label, value], index) => {
    const rowY = y + index * rowHeight;

    doc
      .rect(x, rowY, width, rowHeight)
      .fillColor(COLORS.lightCream)
      .fill();

    drawText(doc, label, x + 12, rowY + 7, 135, {
      size: 8,
      color: COLORS.black,
    });

    drawText(doc, `Rs. ${money(value)}`, x + 145, rowY + 7, 105, {
      size: 8,
      color: COLORS.black,
      align: 'right',
    });

    drawLine(
      doc,
      x,
      rowY + rowHeight,
      x + width,
      rowY + rowHeight,
      COLORS.border
    );
  });

  const totalY = y + rows.length * rowHeight;

  doc
    .rect(x, totalY, width, 28)
    .fillColor(COLORS.maroon)
    .fill();

  drawText(doc, 'Total Amount (Rs.)', x + 12, totalY + 8, 140, {
    size: 10,
    color: COLORS.white,
    weight: 'bold',
  });

  drawText(
    doc,
    `Rs. ${money(order.total_amount)}`,
    x + 145,
    totalY + 8,
    105,
    {
      size: 10,
      color: COLORS.white,
      weight: 'bold',
      align: 'right',
    }
  );

  return totalY + 28;
};

const drawAmountInWords = (doc, order, y) => {
  drawCircleIcon(doc, 39, y + 13);

  drawText(doc, 'Amount in Words', 61, y + 2, 210, {
    size: 9,
    color: COLORS.maroon,
    weight: 'bold',
  });

  drawText(
    doc,
    numberToWords(order.total_amount),
    61,
    y + 19,
    230,
    {
      size: 8,
      color: COLORS.black,
      lineGap: 2,
    }
  );
};

const drawPaymentAndTerms = (doc, y) => {
  const boxWidth = 260;
  const boxHeight = 112;
  const leftX = PAGE.margin;
  const rightX = 310;

  drawRoundedBox(
    doc,
    leftX,
    y,
    boxWidth,
    boxHeight,
    '#FBFAF6',
    COLORS.border
  );

  drawRoundedBox(
    doc,
    rightX,
    y,
    boxWidth,
    boxHeight,
    '#FBFAF6',
    COLORS.border
  );

  drawCircleIcon(doc, leftX + 22, y + 18, 8);

  drawText(doc, 'Payment Details', leftX + 38, y + 13, 180, {
    size: 9,
    color: COLORS.maroon,
    weight: 'bold',
  });

  const paymentRows = [
    ['Bank Name', COMPANY.bankName],
    ['Account No.', COMPANY.accountNumber],
    ['IFSC', COMPANY.ifsc],
    ['UPI', COMPANY.upi],
    ['Payment Terms', COMPANY.paymentTerms],
  ];

  let py = y + 35;

  paymentRows.forEach(([label, value]) => {
    drawText(doc, label, leftX + 12, py, 80, {
      size: 7,
      color: COLORS.black,
    });

    drawText(doc, ':', leftX + 91, py, 7, {
      size: 7,
      color: COLORS.black,
    });

    drawText(doc, value || '-', leftX + 102, py, 145, {
      size: 6.8,
      color: COLORS.black,
    });

    py += 14;
  });

  drawCircleIcon(doc, rightX + 22, y + 18, 8);

  drawText(doc, 'Terms & Conditions', rightX + 38, y + 13, 190, {
    size: 9,
    color: COLORS.maroon,
    weight: 'bold',
  });

  const terms = [
    'Prices are inclusive of applicable GST.',
    'Food items are prepared fresh on the day of delivery.',
    'Cancellations must be notified 24 hours in advance.',
    'We are not responsible for delays caused by unforeseen circumstances beyond our control.',
    'For bulk orders, final quantity may vary by +/-5%.',
  ];

  let ty = y + 35;

  terms.forEach((term, index) => {
    drawText(doc, `${index + 1}.`, rightX + 12, ty, 12, {
      size: 6.5,
      color: COLORS.black,
    });

    drawText(doc, term, rightX + 26, ty, 220, {
      size: 6.5,
      color: COLORS.black,
      lineGap: 1,
    });

    ty += index === 3 ? 21 : 13;
  });
};

const drawThankYou = (doc, y) => {
  drawText(doc, 'Thank You!', 365, y, 190, {
    size: 29,
    color: COLORS.maroon,
    weight: 'script',
    align: 'center',
  });

  drawText(
    doc,
    'We appreciate your business.',
    365,
    y + 34,
    190,
    {
      size: 8,
      color: COLORS.black,
      align: 'center',
    }
  );

  drawText(doc, 'Team BIXZO', 365, y + 49, 190, {
    size: 8,
    color: COLORS.maroon,
    weight: 'bold',
    align: 'center',
  });

  drawLine(
    doc,
    430,
    y + 63,
    490,
    y + 63,
    COLORS.maroon,
    1
  );
};

const drawFooter = (doc) => {
  const y = 785;

doc
    .save()
    .moveTo(0, y - 13)
    .bezierCurveTo(120, y + 35, 250, y - 5, 365, y + 3)
    .bezierCurveTo(455, y + 10, 520, y + 23, PAGE.width, y - 4)
    .lineTo(PAGE.width, PAGE.height)
    .lineTo(0, PAGE.height)
    .closePath()
    .fillColor(COLORS.darkMaroon)
    .fill()
    .restore();

  const footerY = 818;

drawText(doc, 'Phone:', 38, footerY, 34, {
    size: 7,
    color: COLORS.gold,
    weight: 'bold',
  });
  drawText(doc, COMPANY.phone, 74, footerY, 100, {
    size: 7,
    color: COLORS.white,
  });

drawText(doc, 'Email:', 183, footerY, 30, {
    size: 7,
    color: COLORS.gold,
    weight: 'bold',
  });
  drawText(doc, COMPANY.email, 216, footerY, 105, {
    size: 7,
    color: COLORS.white,
  });

drawText(doc, 'Web:', 330, footerY, 24, {
    size: 7,
    color: COLORS.gold,
    weight: 'bold',
  });
  drawText(doc, COMPANY.website, 356, footerY, 90, {
    size: 7,
    color: COLORS.white,
  });

drawText(doc, 'Instagram:', 454, footerY, 42, {
    size: 7,
    color: COLORS.gold,
    weight: 'bold',
  });
  drawText(doc, COMPANY.instagram, 498, footerY, 72, {
    size: 7,
    color: COLORS.white,
  });

  drawLine(
    doc,
    PAGE.margin,
    835,
    PAGE.width - PAGE.margin,
    835,
    COLORS.gold,
    0.6
  );
};

const createInvoicePDF = (order, invoiceNumber, issuedAt = null) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: {
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
      },
      bufferPages: false,
      compress: true,
    });

    const buffers = [];

    doc.on('data', (chunk) => buffers.push(chunk));

    doc.on('end', () => {
      resolve(Buffer.concat(buffers));
    });

    doc.on('error', reject);

    try {

      doc
        .rect(0, 0, PAGE.width, PAGE.height)
        .fillColor(COLORS.cream)
        .fill();

drawHeader(doc, order, invoiceNumber, issuedAt);

const panelY = 158;
      const panelWidth = 190;

      drawAddressPanel(
        doc,
        PAGE.margin,
        panelY,
        panelWidth,
        'Bill To',
        order.billing_address || order.shipping_address
      );

      drawAddressPanel(
        doc,
        220,
        panelY,
        panelWidth,
        'Ship To',
        order.shipping_address
      );

      drawOrderInfo(doc, order, 425, panelY, 145);

const table = drawItemsTable(
        doc,
        order.items || [],
        315
      );

const totalsBottom = drawTotals(
        doc,
        order,
        table.bottom
      );

drawAmountInWords(
        doc,
        order,
        Math.max(totalsBottom + 8, 600)
      );

drawPaymentAndTerms(doc, 665);

drawThankYou(doc, 778);

drawFooter(doc);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });

const uploadPDFToCloudinary = (buffer, invoiceNumber) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'bixzo/invoices',
        resource_type: 'raw',
        public_id: invoiceNumber,
        format: 'pdf',
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      }
    );

    stream.end(buffer);
  });

const generateAndSaveInvoice = async (orderId) => {
  const existingInvoice = await Invoice.findOne({
    where: {
      order_id: orderId,
    },
  });

  if (existingInvoice) {
    return existingInvoice;
  }

  const order = await Order.findByPk(orderId, {
    include: [
      {
        model: OrderItem,
        as: 'items',
      },
    ],
  });

  if (!order) {
    throw new Error('Order not found');
  }

  const invoiceNumber = getInvoiceNumber();

  const pdfBuffer = await createInvoicePDF(
    order,
    invoiceNumber
  );

  const uploaded = await uploadPDFToCloudinary(
    pdfBuffer,
    invoiceNumber
  );

  const publicInvoiceUrl = buildPublicInvoiceUrl(invoiceNumber);

  try {
    return await Invoice.create({
      order_id: order.id,
      invoice_number: invoiceNumber,
      invoice_url: publicInvoiceUrl,
      cloudinary_public_id: uploaded.public_id,
      email_status: 'PENDING',
    });
  } catch (error) {
    await cloudinary.uploader
      .destroy(uploaded.public_id, {
        resource_type: 'raw',
      })
      .catch(() => {});

    throw error;
  }
};

const getAllInvoices = async (query = {}, currentUser = null) => {
  const {
    page = 1,
    limit = 20,
    search,
    email_status,
    from,
    to,
    order_id,
  } = query;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const where = {};
  const orderWhere = {};

if (currentUser && currentUser.account_type === 'CUSTOMER') {
    orderWhere.user_id = currentUser.id;
  }

  if (email_status) {
    where.email_status = email_status;
  }

  if (order_id) {
    where.order_id = order_id;
  }

  if (from || to) {
    where.issued_at = {};
    if (from) where.issued_at[Op.gte] = new Date(from);
    if (to) where.issued_at[Op.lte] = new Date(to);
  }

  if (search && search.trim()) {
    where.invoice_number = { [Op.iLike]: `%${search.trim()}%` };
  }

  const result = await Invoice.findAndCountAll({
    where,
    include: [
      {
        model: Order,
        as: 'order',
        where: Object.keys(orderWhere).length > 0 ? orderWhere : undefined,
        attributes: [
          'id',
          'order_number',
          'status',
          ['status', 'order_status'],
          'payment_status',
          'total_amount',
          'currency',
          'user_id',
        ],
        include: [
          {
            model: User,
            as: 'customer',
            attributes: ['id', 'first_name', 'last_name', 'email', 'phone'],
          },
        ],
      },
    ],
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
    distinct: true,
    order: [['issued_at', 'DESC']],
  });

  return {
    total: result.count,
    page: pageNumber,
    limit: pageSize,
    totalPages: Math.ceil(result.count / pageSize),
    invoices: result.rows,
  };
};

const getInvoiceById = async (invoiceId, currentUser = null) => {
  const orderWhere = {};
  if (currentUser && currentUser.account_type === 'CUSTOMER') {
    orderWhere.user_id = currentUser.id;
  }

  const invoice = await Invoice.findOne({
    where: { id: invoiceId },
    include: [
      {
        model: Order,
        as: 'order',
        where: Object.keys(orderWhere).length > 0 ? orderWhere : undefined,
        attributes: [
          'id',
          'order_number',
          'status',
          ['status', 'order_status'],
          'payment_status',
          'total_amount',
          'currency',
          'user_id',
        ],
        include: [
          {
            model: User,
            as: 'customer',
            attributes: ['id', 'first_name', 'last_name', 'email', 'phone'],
          },
        ],
      },
    ],
  });

  if (!invoice) {
    throw new Error('Invoice not found');
  }

  return invoice;
};

const getInvoicePdfBuffer = async (orderId, userId = null) => {
  const where = { id: orderId };
  if (userId) {
    where.user_id = userId;
  }

  const order = await Order.findOne({
    where,
    include: [
      {
        model: OrderItem,
        as: 'items',
      },
      {
        model: Invoice,
        as: 'invoice',
      },
    ],
  });

  if (!order) {
    const error = new Error('Order not found');
    error.statusCode = 404;
    throw error;
  }

  let invoice = order.invoice;

  if (!invoice && (order.payment_status === 'PAID' || order.payment_method === 'COD')) {
    try {
      invoice = await generateAndSaveInvoice(order.id);
    } catch (error) {

    }
  }

  const invoiceNumber = invoice?.invoice_number || getInvoiceNumber();
  const pdfBuffer = await createInvoicePDF(
    order,
    invoiceNumber,
    invoice?.issued_at || null
  );

  return {
    pdfBuffer,
    invoiceNumber,
    invoiceUrl: invoice?.invoice_url || null,
  };
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const getPublicInvoicePdf = async (identifier) => {
  const cleanIdentifier = String(identifier || '')
    .trim()
    .replace(/\.pdf$/i, '');

  if (!cleanIdentifier) {
    const error = new Error('Invoice not found');
    error.statusCode = 404;
    throw error;
  }

  const where = UUID_REGEX.test(cleanIdentifier)
    ? {
        [Op.or]: [
          { id: cleanIdentifier },
          { order_id: cleanIdentifier },
          { invoice_number: cleanIdentifier },
        ],
      }
    : { invoice_number: cleanIdentifier };

  const invoice = await Invoice.findOne({
    where,
    include: [
      {
        model: Order,
        as: 'order',
        include: [
          {
            model: OrderItem,
            as: 'items',
          },
        ],
      },
    ],
  });

  if (!invoice) {
    const error = new Error('Invoice not found');
    error.statusCode = 404;
    throw error;
  }

if (invoice.cloudinary_public_id) {
    try {
      const signedUrl = cloudinary.utils.private_download_url(
        invoice.cloudinary_public_id,
        '',
        {
          resource_type: 'raw',
          type: 'upload',
          attachment: false,
        }
      );

      const response = await fetch(signedUrl);
      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        return {
          pdfBuffer: Buffer.from(arrayBuffer),
          invoiceNumber: invoice.invoice_number,
        };
      }
    } catch {

    }
  }

  if (!invoice.order) {
    const error = new Error('Order not found for invoice');
    error.statusCode = 404;
    throw error;
  }

  const pdfBuffer = await createInvoicePDF(
    invoice.order,
    invoice.invoice_number,
    invoice.issued_at
  );

  return {
    pdfBuffer,
    invoiceNumber: invoice.invoice_number,
  };
};

module.exports = {
  buildPublicInvoiceUrl,
  generateAndSaveInvoice,
  getInvoicePdfBuffer,
  getPublicInvoicePdf,
  getAllInvoices,
  getInvoiceById,
};