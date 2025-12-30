const customError = require('../utils/customError');
const Movie = require('./../models/movieModel');
const AppFeature = require('./../utils/AppFeature');
const asyncErrorHandler = require('./../utils/asyncErrorHandler');

exports.getHighestRatedMovie = asyncErrorHandler(async (req, res, next) => {
    const movies = await Movie.find().sort('-ratings').limit(5);

    res.status(200).json({
        status: 'success',
        length: movies.length,
        data: {
            movies
        }
    })

})

exports.getAllMovies = asyncErrorHandler(async (req, res, next) => {
    // // PAGINATION
    // const  page = req.query.page * 1 || 1;
    // const limit = req.query.limit * 1 || 10;

    // const skip = (page - 1) * limit;
    // query = query.skip(skip).limit(limit);

    // if (req.query.page) {
    //     const moviesCount = await Movie.countDocuments();
    //     if (skip >= moviesCount) {
    //         throw new Error('Page is not found!');
    //     }
    // }

    const features = new AppFeature(Movie.find(), req.query)
        .filter()
        .sort()
        .limitFields()
        .paginate()
    const movie = await features.query;
    // const movie = await Movie.find().where('duration').gte(118);
    // find({duration: {$gte: 90}, ratings: {$gte: 5}, price: {$lte: 110}});

    res.status(200).json({
        status: 'success',
        length: movie.length,
        data: {
            movie
        }
    })
})

exports.getMovie = asyncErrorHandler(async (req, res, next) => {
    // const movie = await Movie.find({_id: req.params.id});
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
        const err = new customError('No movie with ID found.', 404);
        return next(err);
    }

    res.status(200).json({
        status: 'success',
        length: movie.length,
        data: {
            movie
        }
    })

})

exports.createMovie = asyncErrorHandler(async (req, res, next) => {
    //    const textMovie = new Movie({});
    //    textMovie.save();
    const movie = await Movie.create(req.body);
    res.status(201).json({
        status: 'success',
        data: {
            movie
        }
    });
})

exports.updateMovie = asyncErrorHandler(async (req, res, next) => {
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    if (!movie) {
        const err = new customError('No movie with ID found.', 404);
        return next(err);
    }

    if (!movie) {
        const err = new customError('No movie with ID found.', 404);
        return next(err);
    }

    res.status(200).json({
        status: 'success',
        length: movie.length,
        data: {
            movie
        }
    })

})

exports.deleteMovie = asyncErrorHandler(async (req, res, next) => {
    const movie = await Movie.findByIdAndDelete(req.params.id);

    if (!movie) {
        const err = new customError('No movie with ID found.', 404);
        return next(err);
    }

    res.status(204).json({
        status: 'success',
        data: null
    })

})


// Mongodb Aggregation pipeline ($match and $group)
exports.getMovieStats = asyncErrorHandler(async (req, res, next) => {
    const stats = await Movie.aggregate([
        { $match: { ratings: { $gte: 4.5 } } },
        {
            $group: {
                _id: '$releaseYear',
                avgPrice: { $avg: '$price' },
                avgRating: { $avg: '$ratings' },
                minPrice: { $min: '$price' },
                maxPrice: { $max: '$price' },
                movieCount: { $sum: 1 },
                peiceTotal: { $sum: '$price' }
            }
        },
        { $sort: { minPrice: 1 } },
        { $match: { maxPrice: { $gte: 60 } } }
    ]);
    res.status(200).json({
        status: 'success',
        count: stats.length,
        stats
    })

})

exports.getMoviiesByGenres = asyncErrorHandler(async (req, res, next) => {
    const genre = req.params.genre;
    const movies = await Movie.aggregate([
        { $unwind: '$genres' }, // use to destructure an array field in a mongodb document
        {
            $group: {
                _id: '$genres',
                movieCount: { $sum: 1 },
                movies: { $push: '$name' } // $push is use to add the names of an array field that has been unwind to a group array
            }
        },
        { $addFields: { genre: '$_id' } }, // use to add a custom field to the result or modify a particular field
        { $project: { _id: 0 } }, // use to tell which field to or not show in the result
        { $sort: { movieCount: -1 } },
        { $match: { genre: genre } }
    ]);

    res.status(200).json({
        status: 'success',
        count: movies.length,
        movies
    })

});
