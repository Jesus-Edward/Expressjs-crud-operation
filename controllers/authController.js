const User = require('./../models/userModel');
const asyncErrorHandler = require('./../utils/asyncErrorHandler');
const jwt = require('jsonwebtoken');
const CustomError = require('./../utils/customError');
const util = require('util');
const sendEmail = require('./../utils/email');
const crypto = require('crypto');

const signToken = (id) => {
    return jwt.sign({ id }, process.env.SERVER_STR, { expiresIn: process.env.EXPIRY_TIME });
}

exports.sendResponse = (res, statusCode, user) => {

    const token = signToken(user._id);

    const options = {
        maxAge: process.env.EXPIRY_TIME,
        httpOnly: true
    }

    if (process.env.NODE_ENV === 'production') {
        options.secure = true
    }

    res.cookie('jwt', token, options);

    res.status(statusCode).json({
        status: 'success',
        data: {
            user
        }
    })
}

exports.signup = asyncErrorHandler(async (req, res, next) => {
    const newUser = await User.create(req.body);

    const token = signToken(newUser._id);

    this.sendResponse(res, 201, newUser);
});

exports.login = asyncErrorHandler(async (req, res, next) => {
    const email = req.body.email;
    const password = req.body.password;

    // const {email, password} = req.body;

    if (!email || !password) {
        const error = new CustomError('Please enter a valid email and password to login', 400);
        return next(error);
    }

    const user = await User.findOne({ email }).select('+password');
    // const isMatch = await user.comparePasswordInDB(password, user.password);

    if (!user || !(await user.comparePasswordInDB(password, user.password))) {
        const error = new CustomError('Incorrect email or password', 400);
        return next(error);
    }

    this.sendResponse(res, 200, user);
});

exports.protect = asyncErrorHandler(async (req, res, next) => {

    // Read the header token
    const authorizationToken = req.headers.authorization;

    let token;

    if (authorizationToken && authorizationToken.startsWith('Bearer')) {
        token = authorizationToken.split(' ')[1];
    }

    if (!token) {
        const error = new CustomError("You're not logged in", 401);
        return next(error);
    }

    // Validating the token
    const decodedToken = await util.promisify(jwt.verify)(token, process.env.SERVER_STR);
    console.log(decodedToken);

    // Check if the user exist
    const user = await User.findById(decodedToken.id);
    if (!user) {
        const err = new CustomError('The is no user with the provided token.', 401);
        next(err);
    }

    // If the user has changed their password
    if (await user.isPasswordChanged(decodedToken.iat)) {
        const error = new CustomError('The password has been changed recently, Please login again.', 401);
        return next(error);
    }

    // Allow user to access route
    req.user = user;

    next();

});

// Role and permission functionality
exports.restrict = (role) => {
    return (req, res, next) => {
        if (req.user.role !== role) {
            const error = new CustomError('You do not have the permissions to perform this action', 403);
            next(error)
        }

        next();
    }
}

// If we want to pass multiple role parameters
// exports.restrict = (...role) => {
//     return (req, res, next) => {
//         if (!role.includes(req.user.role)) {
//             const error = new CustomError('You do not have the permissions to perform this action', 403);
//             next(error)
//         }

//         next();
//     }
// }

exports.forgotPassword = asyncErrorHandler(async (req, res, next) => {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
        const err = new CustomError('The is no user with the provided email.', 400);
        next(err);
    }

    const resetToken = user.resetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${req.protocol}://${req.get('host')}/api/v1/reset-password/${resetToken}`;
    const message = `We've received your request to reset your password, please the use the link below to reset you password. Thank you \n\n ${resetUrl} \n\n This reset password link will be valid for 10 minutes`;

    try {

        await sendEmail({
            email: user.email,
            subject: "Password Reset",
            message: message
        });

        this.sendResponse(res, 200);

    } catch (error) {
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        user.save({ validateBeforeSave: false });

        return next(new CustomError("There was an error sending your password reset link, please try again later", 500))
    }

});

exports.resetPassword = asyncErrorHandler(async (req, res, next) => {

    const token = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ passwordResetToken: token, passwordResetExpires: { $gte: Date.now() } });

    if (!user) {
        const err = new CustomError('The token provided is invalid or has expired', 400);
        next(err);
    }

    user.password = req.body.password;
    user.confirm_password = req.body.confirm_password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.passwordChangedAt = Date.now();

    await user.save();

    const loginToken = signToken(user._id);

    this.sendResponse(res, 200, user);

});

