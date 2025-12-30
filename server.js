const dotenv = require('dotenv');
dotenv.config({ path: './.env' });
const mongoose = require('mongoose');

process.on('uncaughtException', (err) => {
    console.log(err.name, err.message);
    console.log('Uncaught exception occured! Shutting down...');
    
    process.exit(1);
});

const app = require('./index');
// console.log(app.get('env'));
console.log(process.env);

mongoose.connect(process.env.CONN_STR, {
    // useNewUrlParser: true
}).then((conn) => {
    //console.log(conn);    
    console.log('DB Connection Successful');
}).catch((error) => {
    console.log(error);
})

const port = process.env.PORT || 3000;

const server = app.listen(port, () => {
    console.log('server has started...');
});

process.on('unhandledRejection', (err) => {
    console.log(err.name, err.message);
    console.log('Unhandled rejection occured! Shutting down...');

    server.close(() => {
        process.exit(1);
    })
})
