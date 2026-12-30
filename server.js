const express = require('express');
const cors = require('cors');
const app = express();
const mongoose = require('mongoose');
const morgan = require('morgan');
const moment = require('moment');
const { parseStringPromise } = require('xml2js');
const gplay = require('google-play-scraper').default;

app.use(cors());

app.use(express.static('public'));
app.set('views', 'public');
app.engine('html', require('ejs').renderFile);
app.set('view engine', 'html');

app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ type: ['application/json', 'application/vnd.api+json'] }));

if (require.main === module) {
    const port = Number(process.env.PORT || 3000);
    if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI before starting the server');
    mongoose.connect(process.env.MONGODB_URI)
        .then(() => app.listen(port))
        .catch(() => {
            console.error('Database connection failed');
            process.exitCode = 1;
        });
}

const SearchTerm = mongoose.model('SearchTerm', {
    text: String,
    time: String
});

app.get('/', (req, res) => res.render('index.html'));

app.get('/api/searchterms', async (req, res) => {
    res.json(await SearchTerm.find());
});

app.get('/api/getiosreviews', async (req, res) => {
    const response = await fetch('https://itunes.apple.com/rss/customerreviews/id=583093664/sortBy=mostRecent/xml');
    if (!response.ok) return res.sendStatus(502);
    res.json(await parseStringPromise(await response.text()));
});

app.post('/api/searchterms', async (req, res) => {
    const searchTerm = await SearchTerm.create({
        text: req.body.text,
        time: moment().format('YYYY-MM-DD HH:mm:ss Z')
    });
    res.json(searchTerm);
});

app.delete('/api/searchterms/:searchterm_id', async (req, res) => {
    await SearchTerm.deleteOne({ _id: req.params.searchterm_id });
    res.json(await SearchTerm.find());
});

app.get('/apps/:appId/reviews', async (req, res) => {
    const { data, nextPaginationToken } = await gplay.reviews({
        appId: req.params.appId,
        sort: gplay.sort.NEWEST,
        paginate: true,
        nextPaginationToken: req.query.nextPaginationToken
    });
    res.json({ results: data, nextPaginationToken });
});

module.exports = app;
