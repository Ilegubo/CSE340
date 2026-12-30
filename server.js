import os from 'os';
import express from 'express';
import {fileURLToPath} from 'url';
import path from 'path';
import { testConnection } from './src/models/db.js';
import router from './src/routes.js';
import session from 'express-session';
import flash from './src/middleware/flash.js';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from './src/site-config.js';


//Define the application environment
const NODE_ENV = process.env.NODE_ENV?.toLowerCase() || 'production';
// Define the port number the server will listen on
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const SESSION_SECRET = process.env.SESSION_SECRET;
const pageDescriptions = {
  '/': SITE_DESCRIPTION,
  '/organizations': 'Meet the organizations working with volunteers to support their communities.',
  '/projects': 'Browse upcoming volunteer service projects and find an opportunity to help.',
  '/categories': 'Explore volunteer service opportunities by category.',
};
const noIndexPaths = [
  /^\/(?:dashboard|users|login|register|logout|test-error)(?:\/|$)/,
  /^\/(?:new-organization|new-project|new-category|create-category)(?:\/|$)/,
  /^\/(?:edit-organization|edit-project|edit-category|assign-categories)(?:\/|$)/,
];

/* Cofigure Express Middleware */
// Serve dynamic ejs files from the public directory
app.use(express.static(path.join(__dirname, 'public')));


app.set('view engine', 'ejs'); //set EJS as the templating engine
app.set('views', path.join(__dirname, 'src/views')) //tell express where to find the EJS  files

// Set up session management
app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 60 * 60 * 1000 } // Session expires after 1 hour of inactivity
}));

// Use flash message middleware
app.use(flash);

// middleware to log all incoming requests
app.use((req, res, next) => {
  if (NODE_ENV === 'development') {
    console.log(`Request method => ${req.method} | RequestURL => ${req.url}`);
  }
  next(); //Pass control to the next middleware or route
})

// middlware to make NODE_ENV available to all templates;
app.use((req, res, next) => {
    res.locals.isLoggedIn = false;
    if (req.session && req.session.user) {
        res.locals.isLoggedIn = true;
    }

    res.locals.user = req.session.user || null;

    res.locals.NODE_ENV = NODE_ENV;
    res.locals.siteName = SITE_NAME;
    res.locals.siteUrl = SITE_URL;
    res.locals.canonicalUrl = `${SITE_URL}${req.path}`;
    res.locals.pageDescription = pageDescriptions[req.path] || SITE_DESCRIPTION;
    res.locals.noIndex =
      req.method !== 'GET' || noIndexPaths.some((pattern) => pattern.test(req.path));
    next();
});

// Allow Express to receive and process common POST data
app.use(express.urlencoded({ extended: true }));
app.use(express.json())

app.use(router);

// Test route for 500 errors

//Create route to CATCH all route 404 errors
app.use((req, res, next) => {
  const err = new Error('Page Not Found');
  err.status = 404;
  next(err);
});

//Global error handler
app.use ((err, req, res, next) => {
  //Log error details for debugging
  console.error('Eror occurred:', err.message);
  console.error('Stack trace:', err.stack);

  //Determine & set status and template
  const status = err.status || 500;
  const template = status === 404 ? '404' : '500';

  //Prepare data for the template
  const context = {
    title: status === 404 ? 'Page Not Found' : 'Server',
    message: err.message
  };
  res.locals.noIndex = true;
  // render the appropriate template
  res.status(status).render(`errors/${template}`, context)
});


app.listen(PORT, HOST, async () => {
  // process.stdout.write('\x1b[2J\x1b[3J\x1b[H');

  try {
    await testConnection();

    
    const localIP = Object.values(os.networkInterfaces())
      .flat()
      .find(i => (i.family === 'IPv4' || i.family === 4) && !i.internal)?.address;
      

    console.log('='.repeat(50));
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log(`Server is running at http://${localIP}:${PORT}`);
    console.log(`Environment: ${NODE_ENV}`);
    console.log('='.repeat(50));

  } catch (error) {
    console.error('Error connecting to the database:', error);
  }
});
