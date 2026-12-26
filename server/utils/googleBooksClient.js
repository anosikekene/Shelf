const axios = require("axios");

const BOOK_API_KEY = process.env.BOOK_API_KEY;
const BASE_URL = "https://www.googleapis.com/books/v1/volumes";
const PAGE_SIZE = 20; 

exports.search = async (query, page) => {
  const { data } = await axios.get(`${BASE_URL}`, { // {} for destructuring the response object to get data directly
    params: {
      q: query,
      startIndex: (page - 1) * PAGE_SIZE,
      maxResults: PAGE_SIZE,
      key: BOOK_API_KEY,
    },
  });

  const items = data.items || []; // Google omits `items` entirely when there are no results


  return {
    results: items.map((b) => ({
      id: b.id,
      title: b.volumeInfo?.title ?? "Untitled",
      type: "book", 
      poster: b.volumeInfo?.imageLinks?.thumbnail?.replace("http://", "https://") ?? null,
      releaseDate: b.volumeInfo?.publishedDate ?? null,
    })),
    hasMore: items.length === PAGE_SIZE,
  };
};
