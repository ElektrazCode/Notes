import { default as express } from 'express';
import { default as hbs } from 'hbs';
import * as path from 'path';
import * as http from 'http';
import { default as logger } from 'morgan';
import { default as cookieParser } from 'cookie-parser';
import * as rfs from 'rotating-file-stream';
import { default as DBG } from 'debug';

import { approotdir } from './approotdir.js';
import { normalizePort, onError, onListening, handle404, basicErrorHandling } from './appsupport.js';

import { router as indexRouter } from './routes/index.js';
import { router as notesRouter } from './routes/notes.js'

import { InMemoryNotesStore } from './models/notes-memory.js';

const app = express();
const __dirname = approotdir;
const port = normalizePort(process.env.PORT || '3000');
const server = http.createServer(app);  //wraps the express app in an http server
const NotesStore = new InMemoryNotesStore();
const debug = DBG('notes:debug');
const debugErr = DBG('notes:error');

app.set('port', port);

// view engine setup
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));
hbs.registerPartials(path.join(__dirname, 'partials'));

//register middleware

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/assets/vendor/bootstrap', express.static(
    path.join(__dirname, 'node_modules', 'bootstrap', 'dist')
));
app.use('/assets/vendor/feather-icons', express.static(
    path.join(__dirname, 'node_modules', 'feather-icons', 'dist')
));
app.use(logger(process.env.REQUEST_LOG_FORMAT || 'dev', {
    stream: process.env.REQUEST_LOG_FILE ? rfs.createStream(process.env.REQUEST_LOG_FILE, {
        size: '10M',
        interval: '1d',
        compression: 'gzip'
    })
        : process.stdout
}));

//Router handlers (controllers)
app.use('/', indexRouter);
app.use('/notes', notesRouter);

//Error handling
app.use(handle404);
app.use(basicErrorHandling);

//Listen to http server for requests
server.listen(port);

//Handlers to handle receiving error or simply listening to ports
server.on('error', onError);
server.on('listening', onListening);
server.on('request', (req, res) => {
    debug(`${new Date().toISOString()} request ${req.method} ${req.url}`);
})

export { port, app, server, NotesStore, debug, debugErr };