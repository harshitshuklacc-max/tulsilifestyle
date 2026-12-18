import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import {
  claimAdminPassword,
  getAuthStatus,
  issueSessionToken,
  requireAdmin,
  verifyAdminPassword,
} from './server/auth.ts';
import {
  addBrand,
  addCategory,
  addOffer,
  addProduct,
  addRepairService,
  addReview,
  cleanText,
  createEnquiry,
  createRepairBooking,
  deleteBrand,
  deleteCategory,
  deleteEnquiry,
  deleteOffer,
  deleteProduct,
  deleteRepairBooking,
  deleteRepairService,
  deleteReview,
  getAdminDashboard,
  getPublicStorefront,
  updateBanners,
  updateBrand,
  updateCategory,
  updateEnquiryStatus,
  updateOffer,
  updateProduct,
  updateRepairBookingStatus,
  updateRepairService,
  updateReview,
  updateStoreInfo,
} from './server/store.ts';
import type { BookingStatus, EnquiryStatus } from './src/types.ts';

dotenv.config();

const PORT = Number(process.env['PORT'] || 3000);
const IS_PROD = process.env['NODE_ENV'] === 'production';
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

try {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
} catch {
  // Read-only containers will return validated dataUrl previews when upload dir cannot be created
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));

// Static uploaded assets
app.use('/uploads', express.static(UPLOADS_DIR));

// Public Storefront API
app.get('/api/storefront', (_req, res) => {
  try {
    res.json(getPublicStorefront());
  } catch (err) {
    console.error('Failed to load storefront:', err);
    res.status(500).json({ error: 'Unable to load storefront data.' });
  }
});

// Public Repair Booking submission
app.post('/api/bookings', (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const fullName = cleanText(body.fullName, 120);
    const mobileNumber = cleanText(body.mobileNumber, 24);
    const watchBrand = cleanText(body.watchBrand, 80);
    const watchModel = cleanText(body.watchModel, 120);
    const repairIssue = cleanText(body.repairIssue, 200);
    const preferredDate = cleanText(body.preferredDate, 40);
    const additionalDetails = cleanText(body.additionalDetails, 600);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    const digits = mobileNumber.replace(/[^\d]/g, '');
    if (digits.length < 10 || digits.length > 15) {
      res.status(400).json({ error: 'Please provide a valid 10-digit mobile number.' });
      return;
    }
    if (!watchBrand) {
      res.status(400).json({ error: 'Please specify the watch brand.' });
      return;
    }
    if (!repairIssue) {
      res.status(400).json({ error: 'Please describe or select the repair issue.' });
      return;
    }
    if (!preferredDate) {
      res.status(400).json({ error: 'Please select a preferred visit date.' });
      return;
    }

    const booking = createRepairBooking({
      fullName,
      mobileNumber,
      watchBrand,
      watchModel: watchModel || 'Not Specified',
      repairIssue,
      preferredDate,
      additionalDetails,
    });
    res.status(201).json({ booking });
  } catch (err) {
    console.error('Failed to create repair booking:', err);
    res.status(500).json({ error: 'Unable to submit repair booking right now.' });
  }
});

// Public Customer Enquiry logging
app.post('/api/enquiries', (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const customerName = cleanText(body.customerName, 120);
    const mobileNumber = cleanText(body.mobileNumber, 24);
    const message = cleanText(body.message, 600);
    if (!message) {
      res.status(400).json({ error: 'Enquiry message is required.' });
      return;
    }
    const enquiry = createEnquiry({
      customerName: customerName || 'Showroom Visitor',
      mobileNumber: mobileNumber || 'WhatsApp Direct',
      productId: cleanText(body.productId, 60),
      productName: cleanText(body.productName, 140),
      brand: cleanText(body.brand, 80),
      message,
    });
    res.status(201).json({ enquiry });
  } catch (err) {
    console.error('Failed to log enquiry:', err);
    res.status(500).json({ error: 'Unable to record enquiry.' });
  }
});

// Admin Auth Endpoints
app.get('/api/admin/auth/status', (_req, res) => {
  res.json(getAuthStatus());
});

app.post('/api/admin/auth/claim', (req, res) => {
  const { password } = (req.body || {}) as { password?: string };
  const result = claimAdminPassword(password || '');
  if (!result.ok) {
    res.status(400).json({ error: result.error || 'Could not set admin password.' });
    return;
  }
  const session = issueSessionToken();
  res.status(201).json(session);
});

app.post('/api/admin/auth/login', (req, res) => {
  const { password } = (req.body || {}) as { password?: string };
  if (!password || !verifyAdminPassword(password)) {
    res.status(401).json({ error: 'Invalid admin password.' });
    return;
  }
  res.json(issueSessionToken());
});

app.get('/api/admin/verify', requireAdmin, (_req, res) => {
  res.json({ authenticated: true });
});

// Protected Admin Dashboard Routes
app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  res.json(getAdminDashboard());
});

app.put('/api/admin/store-info', requireAdmin, (req, res) => {
  const updated = updateStoreInfo(req.body || {});
  res.json({ storeInfo: updated });
});

app.put('/api/admin/banners', requireAdmin, (req, res) => {
  const updated = updateBanners(req.body || {});
  res.json({ banners: updated });
});

// Safe image upload (base64 data URI -> public/uploads)
app.post('/api/admin/upload', requireAdmin, (req, res) => {
  try {
    const { dataUrl } = (req.body || {}) as { dataUrl?: string };
    if (typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Missing image data.' });
      return;
    }
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, or WebP images are supported.' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 2 MB.' });
      return;
    }

    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const fileName = `watch-${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, fileName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }
    try {
      fs.writeFileSync(targetPath, buffer);
      res.status(201).json({ url: `/uploads/${fileName}` });
    } catch {
      res.status(201).json({ url: dataUrl });
    }
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Image upload failed.' });
  }
});

// Products CRUD
app.post('/api/admin/products', requireAdmin, (req, res) => {
  const product = addProduct(req.body || {});
  res.status(201).json({ product });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const product = updateProduct(req.params.id, req.body || {});
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ product });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  if (!deleteProduct(req.params.id)) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Brands CRUD
app.post('/api/admin/brands', requireAdmin, (req, res) => {
  res.status(201).json({ brand: addBrand(req.body || {}) });
});

app.put('/api/admin/brands/:id', requireAdmin, (req, res) => {
  const brand = updateBrand(req.params.id, req.body || {});
  if (!brand) {
    res.status(404).json({ error: 'Brand not found.' });
    return;
  }
  res.json({ brand });
});

app.delete('/api/admin/brands/:id', requireAdmin, (req, res) => {
  if (!deleteBrand(req.params.id)) {
    res.status(404).json({ error: 'Brand not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Categories CRUD
app.post('/api/admin/categories', requireAdmin, (req, res) => {
  res.status(201).json({ category: addCategory(req.body || {}) });
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const category = updateCategory(req.params.id, req.body || {});
  if (!category) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }
  res.json({ category });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  if (!deleteCategory(req.params.id)) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Offers CRUD
app.post('/api/admin/offers', requireAdmin, (req, res) => {
  res.status(201).json({ offer: addOffer(req.body || {}) });
});

app.put('/api/admin/offers/:id', requireAdmin, (req, res) => {
  const offer = updateOffer(req.params.id, req.body || {});
  if (!offer) {
    res.status(404).json({ error: 'Offer not found.' });
    return;
  }
  res.json({ offer });
});

app.delete('/api/admin/offers/:id', requireAdmin, (req, res) => {
  if (!deleteOffer(req.params.id)) {
    res.status(404).json({ error: 'Offer not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Services CRUD
app.post('/api/admin/services', requireAdmin, (req, res) => {
  res.status(201).json({ service: addRepairService(req.body || {}) });
});

app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
  const service = updateRepairService(req.params.id, req.body || {});
  if (!service) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }
  res.json({ service });
});

app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
  if (!deleteRepairService(req.params.id)) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Reviews CRUD
app.post('/api/admin/reviews', requireAdmin, (req, res) => {
  res.status(201).json({ review: addReview(req.body || {}) });
});

app.put('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  const review = updateReview(req.params.id, req.body || {});
  if (!review) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  res.json({ review });
});

app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  if (!deleteReview(req.params.id)) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Repair Bookings Admin
app.put('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const { status } = (req.body || {}) as { status?: BookingStatus };
  const booking = status ? updateRepairBookingStatus(req.params.id, status) : null;
  if (!booking) {
    res.status(400).json({ error: 'Booking not found or invalid status.' });
    return;
  }
  res.json({ booking });
});

app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  if (!deleteRepairBooking(req.params.id)) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Enquiries Admin
app.put('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const { status } = (req.body || {}) as { status?: EnquiryStatus };
  const enquiry = status ? updateEnquiryStatus(req.params.id, status) : null;
  if (!enquiry) {
    res.status(400).json({ error: 'Enquiry not found or invalid status.' });
    return;
  }
  res.json({ enquiry });
});

app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  if (!deleteEnquiry(req.params.id)) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  res.json({ deleted: true });
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tulsi Lifestyle server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
