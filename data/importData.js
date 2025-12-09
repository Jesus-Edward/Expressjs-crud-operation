const dotenv = require('dotenv');
dotenv.config({ path: './.env' });
const mongoose = require('mongoose');
const fs = require('fs');
const Movie = require('./../models/movieModel');

mongoose.connect(process.env.CONN_STR, {
    useNewUrlParser: true
}).then((conn) => {
    console.log('DB Connection Successful');
}).catch((error) => {
    console.log('Some error has occured');
})

const movie = JSON.parse(fs.readFileSync('./data/movies.json', 'utf-8'));

const deleteMovies = async () => {
    try {
        await Movie.deleteMany();
        console.log('Movie deleted successfully');
    } catch (error) {
        console.log(error);
    }
    process.exit();
}

const importMovies = async () => {
    try {
        await Movie.create(movie);
        console.log('Movie imported successfully');
    } catch (error) {
        console.log(error);
    }
    process.exit();
}

if (process.argv[2] === '--delete') {
    deleteMovies();
}else {
    importMovies();
}

