const Order = require('../models/Order');
const Service = require('../models/Service');
const STATUSES = ['Pending', 'Picked Up', 'Washing', 'Ready', 'Delivered'];
const SERVICE_ALIASES = new Map([['Wash & Fold', 'Wash']]);

const findService = async (name) => {
  const service = await Service.findOne({ name });
  if (service) return service;
  const canonicalName = SERVICE_ALIASES.get(name);
  return canonicalName ? Service.findOne({ name: canonicalName }) : null;
};

exports.create = async (req, res, next) => {
  try {
    const { service, quantity, pickupDate, notes } = req.body;
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) return res.status(400).json({ message: 'Quantity must be a positive whole number' });
    const selectedService = await findService(service);
    if (!selectedService) return res.status(400).json({ message: 'Invalid or unavailable service' });
    const order = await Order.create({ userId: req.user.id, customer: req.user.name, service, quantity: qty, price: selectedService.price * qty, pickupDate: pickupDate || '', notes: notes || '' });
    res.status(201).json(order);
  } catch (err) { next(err); }
};

exports.getAll = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user.id };
    res.json(await Order.find(filter).sort({ createdAt: -1 }));
  } catch (err) { next(err); }
};

exports.getOne = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role !== 'admin' && order.userId.toString() !== req.user.id) return res.status(403).json({ message: 'Access denied' });
    res.json(order);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const { service, quantity, pickupDate, notes } = req.body;
    let selectedService;
    if (service !== undefined) {
      selectedService = await findService(service);
      if (!selectedService) return res.status(400).json({ message: 'Invalid or unavailable service' });
      order.service = service;
    }
    if (quantity !== undefined) {
      const qty = Number(quantity);
      if (!Number.isInteger(qty) || qty < 1) return res.status(400).json({ message: 'Quantity must be a positive whole number' });
      order.quantity = qty;
    }
    if (pickupDate !== undefined) order.pickupDate = pickupDate;
    if (notes !== undefined) order.notes = notes;
    if (service !== undefined || quantity !== undefined) {
      selectedService = selectedService || await findService(order.service);
      if (!selectedService) return res.status(400).json({ message: 'The order service is no longer available' });
      order.price = selectedService.price * order.quantity;
    }
    await order.save();
    res.json(order);
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    if (!STATUSES.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const isOwner = order.userId.toString() === req.user.id;
    if (req.user.role !== 'admin' && !(isOwner && order.status === 'Pending')) return res.status(403).json({ message: 'Access denied' });
    await order.deleteOne();
    res.json({ message: 'Order deleted' });
  } catch (err) { next(err); }
};
