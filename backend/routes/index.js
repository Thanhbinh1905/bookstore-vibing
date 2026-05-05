var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  res.json({ name: 'QB BookStore API', status: 'ok' });
});

module.exports = router;
