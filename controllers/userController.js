const User = require('./../models/userModel');
const asyncErrorHandler = require('./../utils/asyncErrorHandler');
const jwt = require('jsonwebtoken');
const CustomError = require('./../utils/customError');
const util = require('util');
const sendEmail = require('./../utils/email');
const crypto = require('crypto');
const authController = require('./authController');

const filterBody = (obj, ...allowedFields) => {
    const newObj = {};
    Object.keys(obj).forEach(prop => {
        if (allowedFields.includes(prop)) {
            newObj[prop] = obj[prop];
        }
    })

    return newObj;
}

exports.allUsers = asyncErrorHandler(async (req, res, next) => {
    const users = await User.find();

    authController.sendResponse(res, 200, users);
});

exports.deleteUser = asyncErrorHandler(async (req, res, next) => {
    const deletedUser = await User.findByIdAndUpdate(req.user.id, {active: false});
    res.status(204).json({
        status: 'success',
        data: null
    })
});

exports.updatePassword = asyncErrorHandler(async (req, res, next) => {
    const user = await User.findById(req.user._id).select('+password');

    if (await !(user.comparePasswordInDB(req.body.current_password, user.password))) {
        next(new CustomError('The current password does not match our record', 400));
    }

    user.password = req.body.password;
    user.confirm_password = req.body.confirm_password;

    await user.save();

    const loginToken = signToken(user._id);

    // res.status(200).json({
    //     status: 'success',
    //     token: loginToken,
    //     user
    // })

    authController.sendResponse(res, 200, user);
});

exports.updateMe = asyncErrorHandler(async(req, res, next) => {
    
    if(req.body.password || req.body.confirm_password) {
        next(new CustomError("This is not a password update endpoint", 400));
    }
    
    const id = req.user._id;
    const bodyObj = filterBody(req.body, 'name', 'email');
    const user = await User.findByIdAndUpdate(id, bodyObj, {
        runValidators: true,
        new: true
    });

    authController.sendResponse(res, 200, user);

})