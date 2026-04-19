import * as express from 'express';
import { NotesStore as notes } from '../app.js';
const router = express.Router();

/* GET home page. */
router.get('/', async (req, res, next) => {
  try {
    const keyList = await notes.keylist();
    const keyPromises = await keyList.map(key => notes.read(key));
    const notelist = await Promise.all(keyPromises);
    if (notelist.length)
      res.render('index', { title: 'Notes', notelist: notelist });
    else
      res.render('index', { title: 'Notes', notelist: undefined })
  }
  catch (err) {
    next(err);
  }
});

export { router };