const axios = require("axios");

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

exports.search = async (query, page) => {
  //console.log(`Searching TMDB for "${query}" (page ${page})`);
  const genres = await getGenreMap();

  const {data} = await axios.get(`${BASE_URL}/search/multi`, {
    params: {
      api_key: TMDB_API_KEY,
      query: query, page,
      include_adult: true,
    },
  });

   //console.log("TMDB search response:", data);

return {
    results: data.results
  .filter(m => m.media_type === 'movie' || m.media_type === 'tv')   // drop "person" results
  .map(m => ({
    id: String(m.id),
    title: m.title || m.name,
    type: m.media_type,                                              
    poster: m.poster_path ? `https://image.tmdb.org/t/p/w185${m.poster_path}` : null,
    releaseDate: m.release_date || m.first_air_date || null,
    genres: (m.genre_ids ?? []).map((id) => genres[id]).filter(Boolean),

  })),
    hasMore: data.page < data.total_pages,
  };
}


exports.getDetails = async (type, id) => {
  const {data} = await axios.get(`${BASE_URL}/${type}/${id}`, {
    params: {
      api_key: TMDB_API_KEY,
    },
  });
  
  return data;
};

let genreMap = null;

async function getGenreMap() {
  if (genreMap) return genreMap;
  try {
    const [movie, tv] = await Promise.all([
      axios.get("https://api.themoviedb.org/3/genre/movie/list"),
      axios.get("https://api.themoviedb.org/3/genre/tv/list"),
    ]);
    genreMap = {};
    [...movie.data.genres, ...tv.data.genres].forEach((g) => {
      genreMap[g.id] = g.name;
    });
    return genreMap;
  } catch (err) {
    console.error("Genre list failed:", err.message);
    return {};
  }
}