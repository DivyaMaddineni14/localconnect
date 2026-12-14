import { Router } from 'express';
import type { Request, RequestHandler } from 'express';
import { z } from 'zod';
import { asyncHandler, HttpError } from '../http';
import { createRequireAuth, type AuthedRequest } from '../middleware/auth';
import { AuthService } from '../services/auth.service';
import { ProviderServicesService } from '../services/provider-services.service';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const timePattern = /^(1[0-2]|[1-9]):[0-5]\d (AM|PM)$/;
const photoPattern = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const maxServicePhotos = 5;
const maxPhotoDataUrlLength = 2_000_000;
const maxPhotoPayloadLength = 3_250_000;

const serviceFieldsSchema = z.object({
  category: z.string().trim().min(1).max(100),
  serviceName: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(800),
  includedItems: z.string().trim().min(1).max(2000),
  photoDataUrls: z.array(
    z.string()
      .max(maxPhotoDataUrlLength, 'Choose a smaller service photo.')
      .regex(photoPattern, 'Choose a JPEG, PNG, or WebP service photo.'),
  ).max(maxServicePhotos, `Add no more than ${maxServicePhotos} service photos.`).default([]),
  price: z.number().positive().max(9_999_999.99),
  pricingType: z.enum(['starting', 'fixed']),
  duration: z.string().trim().min(1).max(60),
  extraCharges: z.string().trim().max(500),
  serviceArea: z.string().trim().min(1).max(200),
  areaLatitude: z.number().min(-90).max(90),
  areaLongitude: z.number().min(-180).max(180),
  radiusKm: z.number().int().min(1).max(100),
  availableDays: z.array(z.enum(days)).min(1).max(7),
  startTime: z.string().regex(timePattern, 'Choose a valid start time.'),
  endTime: z.string().regex(timePattern, 'Choose a valid end time.'),
});

function validateServiceFields(
  input: z.infer<typeof serviceFieldsSchema>,
  context: z.RefinementCtx,
) {
  if (new Set(input.availableDays).size !== input.availableDays.length) {
    context.addIssue({ code: 'custom', path: ['availableDays'], message: 'Remove duplicate working days.' });
  }
  if (new Set(input.photoDataUrls).size !== input.photoDataUrls.length) {
    context.addIssue({ code: 'custom', path: ['photoDataUrls'], message: 'Remove duplicate service photos.' });
  }
  if (input.photoDataUrls.reduce((total, photo) => total + photo.length, 0) > maxPhotoPayloadLength) {
    context.addIssue({ code: 'custom', path: ['photoDataUrls'], message: 'Choose smaller service photos.' });
  }
  if (timeToMinutes(input.endTime) <= timeToMinutes(input.startTime)) {
    context.addIssue({ code: 'custom', path: ['endTime'], message: 'The end time must be later than the start time.' });
  }
}

const serviceInputSchema = serviceFieldsSchema
  .extend({ status: z.enum(['draft', 'published']) })
  .superRefine(validateServiceFields);
const serviceUpdateSchema = serviceFieldsSchema.superRefine(validateServiceFields);

const updateStatusSchema = z.object({
  status: z.enum(['published', 'paused']),
});

function timeToMinutes(value: string): number {
  const [time, period] = value.split(' ');
  const [hour, minute] = time.split(':').map(Number);
  return ((hour % 12) + (period === 'PM' ? 12 : 0)) * 60 + minute;
}

function providerIdFromRequest(req: Request): string {
  const user = (req as AuthedRequest).user;
  if (!user) throw new HttpError(401, 'Authentication required.');
  if (user.role !== 'PROVIDER') throw new HttpError(403, 'Only provider accounts can manage services.');
  return user.id;
}

const authService = new AuthService();
const requireAuth = createRequireAuth(authService);
const requireProvider: RequestHandler = (req, _res, next) => {
  try {
    providerIdFromRequest(req);
    next();
  } catch (error) {
    next(error);
  }
};

const services = new ProviderServicesService();
const router = Router();

router.use(requireAuth, requireProvider);

router.get('/services', asyncHandler(async (req, res) => {
  const providerId = providerIdFromRequest(req);
  res.json({ services: await services.list(providerId) });
}));

router.post('/services', asyncHandler(async (req, res) => {
  const providerId = providerIdFromRequest(req);
  const input = serviceInputSchema.parse(req.body ?? {});
  const service = await services.create(providerId, input);
  res.status(201).json({ service });
}));

router.patch('/services/:serviceId', asyncHandler(async (req, res) => {
  const providerId = providerIdFromRequest(req);
  const serviceId = z.string().uuid().parse(req.params.serviceId);
  const input = serviceUpdateSchema.parse(req.body ?? {});
  const service = await services.update(providerId, serviceId, input);
  res.json({ service });
}));

router.patch('/services/:serviceId/status', asyncHandler(async (req, res) => {
  const providerId = providerIdFromRequest(req);
  const serviceId = z.string().uuid().parse(req.params.serviceId);
  const { status } = updateStatusSchema.parse(req.body ?? {});
  const service = await services.updateStatus(providerId, serviceId, status);
  res.json({ service });
}));

router.delete('/services/:serviceId', asyncHandler(async (req, res) => {
  const providerId = providerIdFromRequest(req);
  const serviceId = z.string().uuid().parse(req.params.serviceId);
  await services.delete(providerId, serviceId);
  res.status(204).end();
}));

export const providerServicesController = router;
