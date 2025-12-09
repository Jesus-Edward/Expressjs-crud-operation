const express = require('express');
const userController = require('./../controllers/userController');

const router = express.Router();

router.route('/signup').post(userController.signup);
router.route('/all/users').get(userController.allUsers);

module.exports = router;