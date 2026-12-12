const Service = require('../models/Service');

const DEFAULT_SERVICES = [
  { name: 'Wash', price: 20 },
  { name: 'Wash & Iron', price: 30 },
  { name: 'Dry Clean', price: 80 },
  { name: 'Iron', price: 10 },
];

const normalizeService = (body = {}, partial = false) => {
  const updates = {};
  if (!partial || body.name !== undefined) {
    if (typeof body.name !== 'string' || !body.name.trim()) return { error: 'Service name must be a non-empty string' };
    updates.name = body.name.trim();
  }
  if (!partial || body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0.01) return { error: 'Price must be a number greater than zero' };
    updates.price = price;
  }
  if (body.description !== undefined) {
    if (typeof body.description !== 'string') return { error: 'Description must be a string' };
    updates.description = body.description.trim();
  }
  return { updates };
};

exports.seedDefaults = async () => {
  const settings = Service.db.collection('app_settings');
  const markerId = 'default_services_catalog_v2';
  try {
    await settings.insertOne({ _id: markerId, createdAt: new Date() });
  } catch (error) {
    if (error.code === 11000) return;
    throw error;
  }

  try {
    await Service.bulkWrite(DEFAULT_SERVICES.map((service) => ({
      updateOne: {
        filter: { name: service.name },
        update: { $setOnInsert: service },
        upsert: true,
      },
    })));
  } catch (error) {
    await settings.deleteOne({ _id: markerId });
    throw error;
  }
};

exports.getAll = async (req, res, next) => {
  try {
    res.json(await Service.find().sort({ name: 1 }));
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { updates, error } = normalizeService(req.body);
    if (error) return res.status(400).json({ message: error });
    const service = await Service.create(updates);
    res.status(201).json(service);
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { updates, error } = normalizeService(req.body, true);
    if (error) return res.status(400).json({ message: error });

    const service = await Service.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json(service);
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json({ message: 'Service deleted' });
  } catch (error) {
    next(error);
  }
};
