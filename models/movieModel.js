const mongoose = require('mongoose');
const fs = require('fs');

const movieSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'The name field is required.'],
        unique: true,
        trim: true,
        length: 255
    },
    description: String,
    duration: {
        type: Number,
        required: [true, 'The duration field is required.']
    },
    ratings: {
        type: Number,
        default: 1
    },
    totalRatings: {
        type: Number
    },
    releaseYear: {
        type: Number,
        required: [true, "Release year is a required field."],
    },
    releaseDate: {
        type: Date,
    },
    createdAt: {
        type: Date,
        default: Date.now(),
        select: false
    },
    genres: {
        type: [String],
        required: [true, "Genres is a required field."],
    },
    directors: {
        type: [String],
        required: [true, "Directors is a required field."],
    },
    coverImage: {
        type: String,
        required: [true, "The cover image is required."]
    },
    casts: {
        type: [String],
        required: [true, "Casts is a required field."],
    },
    price: {
        type: Number,
        required: [true, "The price field is required."]
    },
    createdBy: String
}, {
    toJSON: {virtuals: true},
    toObject: {virtuals: true}
});

movieSchema.virtual('durationInHour').get(function() {
    return this.duration / 60;
});

// used on mongoose save and create method
movieSchema.pre('save', function (next) {
    // console.log(this);
    this.createdBy = 'August React';
    // next();
});

movieSchema.post('save', function(doc, next) {
    const content = `A new document with name ${doc.name} has been added to the database by ${doc.createdBy}.`
    fs.writeFileSync('./Logs/log.text', content, {flag: 'a'}, (err) => {
        console.log(err);
    });

    next();
});

movieSchema.pre(/^find/, function(next) {
    this.find({releaseDate: {$lte: Date.now()}});
    // next();
})

movieSchema.pre('aggregate', function(next) {
    this.pipeline().unshift({$match: {releaseDate: {$lte: new Date()}}});
    // next();
})

const Movie = mongoose.model('movie', movieSchema);

module.exports = Movie;