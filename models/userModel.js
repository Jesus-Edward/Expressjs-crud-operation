const mongoose = require('mongoose');
const validator = require('validator');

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
    }
})

const User = mongoose.model('user', userSchema);
module.exports = User;