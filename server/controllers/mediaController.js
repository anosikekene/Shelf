const tmdb = require("../utils/tmdbClient");
const gb = require("../utils/gbClient");
const books = require("../utils/googleBooksClient");
//const Media = require("../models/Media");
const Review = require("../models/Review");

exports.getAllMedia = async (req, res) => {
  try {
    const media = await Media.find();
    res.json(media);
  } catch (error) {
    res.status(500).json({ error: "Server error2" });
  }
};

//http://localhost:3000/media/search?title=
const adapters = {
  movie: require('../utils/tmdbClient'),
  book: require('../utils/googleBooksClient'),
  game: require('../utils/gbClient'),
};

exports.searchMedia = async (req, res) => {
  const type = req.baseUrl.replace("/", "");  

 const adapter = adapters[req.mediaType];
if (!adapter) {
  return res.status(400).json({ error: `Unknown media type: ${req.mediaType}` });
}
  const q = (req.query.title || "").trim();
  if (q.length < 2) return res.json({ results: [], hasMore: false });

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  try {
    res.json(await adapter.search(q, page));
  } catch (err) {

  res.status(502).json({ error: "Search provider failed" });
}
};

exports.getMediaReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ mediaId: req.params.mediaId }).populate(
      "userId",
      "username",
    );
    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
