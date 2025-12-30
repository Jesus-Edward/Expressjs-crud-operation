const express = require('express');
const userController = require('./../controllers/userController');
const authController = require('./../controllers/authController');


const router = express.Router();

router.route('/update-password').patch(authController.protect, userController.updatePassword);
router.route('/update-details').patch(authController.protect, userController.updateMe);
router.route('/all/users').get(userController.allUsers);
router.route('/delete-my-account').delete(authController.protect, userController.deleteUser);

module.exports = router;