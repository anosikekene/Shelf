//import SearchBar from "./SearchBar";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDashboard } from "../context/DashboardContext";
import "./AddReviewPopup.css";
import { useEffect, useRef } from "react";

function AddToShelf({ // "I reviewed..." popup
  setIsPopupVisible,
  selectedItem,
  triggerRefresh,
  setShowPopup,
}) {
  const [rating, setRating] = useState(selectedItem?.rating || "");
  const [comment, setComment] = useState(selectedItem?.comment || "");
  const navigate = useNavigate();
  const [user] = useState(localStorage.getItem("user"));
  const [token] = useState(localStorage.getItem("token"));
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`http://localhost:3000/${user}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: selectedItem.id,
          rating,
          comment,
          title: selectedItem.title,
          type: selectedItem.type,
          poster: selectedItem?.poster,
        }),
      });
      if (response.ok) {
        setShowPopup(false);
        setIsPopupVisible(false);
        triggerRefresh();
        navigate(`/${user}`);
      } else {
        console.log("FAILURE");
      }
    } catch (error) {
      console.log(error);
    }
  };
  console.log(selectedItem.id);
  return (
    <div className="popup-container">
      <div className="popup-content">
        <div className="popup-header">
          <p>I finished...</p>
          {<button onClick={() => setIsPopupVisible(false)}>X</button>}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="popup-body">
            <div className="poster">
              <img
                src={selectedItem.poster}
                alt={selectedItem.title + "poster"}
              ></img>
            </div>
            <div className="info">
              <h1>{selectedItem.title}</h1>
              <p>
                {selectedItem.releaseDate
                  ? `(${selectedItem.releaseDate.slice(0, 4)})`
                  : ""}
              </p>
              <p>{selectedItem.type}</p>

              <input
                type="text"
                placeholder="Rating..."
                onChange={(e) => setRating(e.target.value)}
                value={rating}
              ></input>
              <input
                type="text"
                placeholder="Comments..."
                onChange={(e) => setComment(e.target.value)}
                value={comment}
              ></input>
              <button type="submit">Submit</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function SearchResults({ type, query, onselect }) {
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const containerRef = useRef(null);
  const sentinelRef = useRef(null);
  const TYPE_LABELS = { movie: "Movie", tv: "TV", book: "Book", game: "Game" };

  useEffect(() => {
    const controller = new AbortController();

    async function loadPage() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `http://localhost:3000/${type}/search?title=${encodeURIComponent(query)}&page=${page}`,
          { signal: controller.signal },
        );
        // console.log("Search results:", res);
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const data = await res.json();
        setResults((prev) => [...prev, ...data.results]);
        setHasMore(data.hasMore);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Something went wrong. Try again.");
          setHasMore(false);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadPage();
    return () => controller.abort();
  }, [type, query, page]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || results.length === 0) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading && hasMore) setPage((p) => p + 1);
      },
      { root: containerRef.current, rootMargin: "100px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loading, hasMore, results.length]);

  return ( 
    <div ref={containerRef} className="search-results">
      {results.map((result) => (
      <div key={`${result.type}:${result.id}`} className="result-container">
  <div className="result-row" onClick={() => onselect(result)}>
    {result.poster ? (
      <img className="search-img" src={result.poster} alt="" />
    ) : (
      <div className="no-image" />
    )}

    <div className="result-info">
      <div className="result-top">
        <p className="result-title">{result.title}</p>
        <span className={`type-tag type-${result.type}`}>
          {TYPE_LABELS[result.type] ?? result.type}
        </span>
      </div>

      {result.releaseDate && (
        <p className="result-date">{result.releaseDate.slice(0, 4)}</p>
      )}

      {result.genres?.length > 0 && (
        <p className="result-genres">{result.genres.slice(0, 2).join(" · ")}</p>
      )}
    </div>
  </div>
</div>
      ))}
      
      <div aria-live="polite">
        {loading && <p>Loading...</p>}
        {error && <p>{error}</p>}
      </div>
      <div ref={sentinelRef} style={{ height: 1 }} />
    </div>
  );
}

function SearchBar({ triggerRefresh, setShowPopup, type }) {
  const [query, setQuery] = useState("");
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");


const handleKeyDown = (e) => {
  if (e.key === "Enter") setSubmittedQuery(e.target.value.trim());
};


  function handleSelectedItem(result) {
    setSelectedItem(result);
    console.log(result.id);
    setIsPopupVisible(true);
  }

  
  return (
    <div>
      <div className="popup-info">
        <input
          placeholder="Search"
          type="text"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          value={query}
        ></input>
      </div>
      <div>
        {submittedQuery.length >= 2 && (
          <SearchResults
            key={`${type}:${submittedQuery}`}
            type={type}
            query={submittedQuery}
            onselect={handleSelectedItem}
          />
        )}
      </div>
      <div className="add-to-shelf">
        {isPopupVisible && (
          <AddToShelf
            setIsPopupVisible={setIsPopupVisible}
            selectedItem={selectedItem}
            triggerRefresh={triggerRefresh}
            setShowPopup={setShowPopup}
          ></AddToShelf>
        )}
      </div>
    </div>
  );
}
const TYPES = [
  { value: "movie", label: "Movies/TV" },
  { value: "game", label: "Video Games" },
  { value: "book", label: "Books" },
];
function AddReviewPopup({ setShowPopup }) { // Add to Shelf popup
  const handleClose = () => {
    setIsPopupVisible(false);
    setSelectedReview(null);
  };
  const { // pulling variables from DashboardContext
    triggerRefresh,
    setIsPopupVisible,
    selectedReview,
    setSelectedReview,
  } = useDashboard();
  const [type, setType] = useState("movie");
  return (
    <div className="popup-container">
      <div className="popup-content">
        <div className="popup-header">
          <p>Add to your Shelf...</p>
          <button onClick={handleClose}>X</button>
        </div>
        {selectedReview ? (
          <AddToShelf
            setIsPopupVisible={handleClose}
            selectedItem={selectedReview}
            triggerRefresh={triggerRefresh}
            setShowPopup={handleClose}
          />
        ) : (
          <div>
            <div className="media-btn">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={type === t.value ? "active" : ""}
                  aria-pressed={type === t.value}
                  onClick={() => setType(t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <SearchBar
              type={type}
              triggerRefresh={triggerRefresh}
              setShowPopup={setIsPopupVisible}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default AddReviewPopup;
