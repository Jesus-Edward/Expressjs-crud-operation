//IMPORT PACKAGE
const express = require('express');
const morgan = require('morgan');
const qs = require('qs');
const moviesRouter = require('./routes/movieRoutes');
const authRouter = require('./routes/authRouter');
const customError = require('./utils/customError');
const globalErrorHandler = require('./controllers/errorController');

let app = express();

app.set("query parser", (str) => qs.parse(str));
app.use(express.json());

app.use(express.static('./public'))

//USING ROUTES
app.use('/api/v1/users', authRouter);
app.use('/api/v1/movies', moviesRouter);

app.use((req, res, next) => {
    // res.status(404).json({
    //     status: 'Failed',
    //     message: `No url ${req.originalUrl} on the server was found!!!`
    // });

    // const err = new Error(`No url ${req.originalUrl} on the server was found!!!`);
    // err.status = 'Failed';
    // err.statusCode = 404;
    // next(err);

    const err = new customError(`No url ${req.originalUrl} on the server was found!!!`, 404);
    next(err);
});

// app.use((error, req, res, next) => {
//     error.statusCode = error.statusCode || 500;
//     error.status = error.status || 'Error';
//     res.status(error.statusCode).json({
//         status: error.statusCode,
//         message: error.message
//     });
// });
app.use(globalErrorHandler);

module.exports = app;