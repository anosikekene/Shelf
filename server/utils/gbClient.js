const axios = require("axios");
const GB_API_KEY = process.env.GB_API_KEY;
const BASE_URL = "https://api.gamebrain.co/v1/games";
const PAGE_SIZE = 20;     
const MAX_OFFSET = 1000;  // GameBrain's cap

exports.search = async (query, page) => {
  const offset = (page - 1) * PAGE_SIZE;
  if (offset >= MAX_OFFSET) { 
    return { results: [], hasMore: false };
  }

  const { data } = await axios.get(BASE_URL, {
    params: {
      query,
      limit: PAGE_SIZE,
      offset,
      "api-key": GB_API_KEY,
    },
  });

    // console.log("GameBrain sample:", JSON.stringify(data).slice(0, 400)); 

  const items = data.results || [];

  return {
    results: items.map((g) => ({
      id: String(g.id),
      title: g.name,
      type: "game", 
      poster: g.image ?? null,
      releaseDate: g.year != null ? String(g.year) : null, 
    })),
    hasMore: items.length === PAGE_SIZE && offset + PAGE_SIZE <= MAX_OFFSET,
  };
};
