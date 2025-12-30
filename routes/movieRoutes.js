const express = require('express');
const moviesController = require('./../controllers/moviesController');
const authController = require('./../controllers/authController');

const router = express.Router();

// router.param('id', moviesController.checkId)

router.route('/get-highest-rated').get(moviesController.getHighestRatedMovie);
router.route('/get-movies-stats').get(moviesController.getMovieStats);
router.route('/get-movies-genres/:genre').get(moviesController.getMoviiesByGenres);

router.route('/')
    .get(authController.protect, moviesController.getAllMovies)
    .post(moviesController.createMovie)


router.route('/:id')
    .get(moviesController.getMovie)
    .patch(moviesController.updateMovie)
    .delete(authController.protect, authController.restrict('admin'), moviesController.deleteMovie)


module.exports = router;