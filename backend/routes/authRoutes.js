const router = require('express').Router();
const validate = require('../middleware/validate');
const { register, login } = require('../controllers/authController');

router.post('/register', validate(['name', 'email', 'password']), register);
router.post('/login', validate(['email', 'password']), login);

module.exports = router;
