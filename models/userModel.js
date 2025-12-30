const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'The name field is required'],
        maxlength: 255,
    },
    email: {
        type: String,
        required: [true, 'The email field is required'],
        lowercase: true,
        unique: true,
        validate: [
            validator.isEmail, 'Please enter a valid email'
        ]
    },
    photo: {
        type: String
    },
    password: {
        type: String,
        required: [true, 'Please enter your password'],
        minlength: 8,
        select: false
    },
    confirm_password: {
        type: String,
        required: [true, 'Please confirm your password'],
        validate: {
            validator: function(val) {
                return val == this.password
            },
            message: 'The password confirmation does not match.'
        }
    },
    active: {
        type: Boolean,
        default: true,
        select: false
    },
    passwordChangedAt: Date,
    role: {
        type: String,
        enum: ['admin', 'user'],
        default: 'user'
    },
    passwordResetToken: String,
    passwordResetExpires: Date
});

userSchema.pre('save', async function() {
    if (!this.isModified('password')) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 12);
    this.confirm_password = undefined;
});

userSchema.pre(/^find/, function() {
    this.find({active: {$ne: false}});
})

userSchema.methods.comparePasswordInDB = async function(pswd, pwsdDb) {
    return await bcrypt.compare(pswd, pwsdDb);
}

userSchema.methods.isPasswordChanged = async function(JWTTimestamp) {
    if(this.passwordChangedAt){
        const passwordChangedAtTimestamp = parseInt(this.passwordChangedAt.getTime()/1000, 10);
        console.log(passwordChangedAtTimestamp, JWTTimestamp);
        return await JWTTimestamp < passwordChangedAtTimestamp;
    }
    return false;
}

userSchema.methods.resetPasswordToken = function () {
    const resetToken = crypto.randomBytes(32).toString('hex');

    this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

    console.log(resetToken, this.passwordResetToken);

    return resetToken;
}

const User = mongoose.model('user', userSchema);
module.exports = User;