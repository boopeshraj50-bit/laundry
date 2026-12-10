const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controllers/orderController');

router.use(authenticate);
router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.post('/', authorize('customer'), validate(['service', 'quantity']), c.create);
router.put('/:id', authorize('admin'), c.update);
router.patch('/:id/status', authorize('admin'), validate(['status']), c.updateStatus);
router.delete('/:id', c.remove);

module.exports = router;
