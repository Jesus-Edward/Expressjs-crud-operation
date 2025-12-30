//IMPORT PACKAGE
const express = require('express');
const morgan = require('morgan');
const qs = require('qs');
const moviesRouter = require('./routes/movieRoutes');
const authRouter = require('./routes/authRouter');
const userRouter = require('./routes/userRouter');
const customError = require('./utils/customError');
const globalErrorHandler = require('./controllers/errorController');
const rateLimiter = require('express-rate-limit');
const helmet = require('helmet');
const sanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

let app = express();
app.use(helmet());

let limiter = rateLimiter({
    limit: 1000,
    windowMs: 60 * 60 * 1000,
    message: "We've received too many requests, please try again later"
});

app.use('/api', limiter);

app.set("query parser", (str) => qs.parse(str));
app.use(express.json({limit: '10kb'})); //Passing the limit property forec our app to accept request body size of 10kb, larger than that will see the rest being truncated.
// app.use(sanitize());
// app.use(xss());

app.use(express.static('./public'))

//USING ROUTES
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/user', userRouter);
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