const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controllers/orderController');

const normalizeOrderBody = (req, res, next) => {
  const body = req.body || {};
  if ((body.service === undefined || body.service === '') && body.serviceType !== undefined) {
    body.service = body.serviceType;
  }
  if ((body.quantity === undefined || body.quantity === '') && body.itemsCount !== undefined) {
    body.quantity = body.itemsCount;
  }
  req.body = body;
  next();
};

router.use(authenticate);
router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.post('/', authorize('customer'), normalizeOrderBody, validate(['service', 'quantity']), c.create);
router.put('/:id', authorize('admin'), c.update);
router.patch('/:id/status', authorize('admin'), validate(['status']), c.updateStatus);
router.delete('/:id', c.remove);

module.exports = router;
