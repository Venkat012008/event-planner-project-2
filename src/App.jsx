import React, { useState, useEffect } from 'react';

const NGO_LOCATIONS = [
  "New York Community Center", "London Impact Hub", "Delhi Social Catalyst",
  "Sydney Care Point", "Berlin Green Space", "Tokyo Harmony Hall",
  "Paris Unity Wing", "Nairobi Growth Lab"
];

const CATEGORIES = ["Upcoming", "Past"];

const App = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [registeredEvents, setRegisteredEvents] = useState(new Set());
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts');
        const data = await response.json();
        
        // Map data to include realistic NGO properties
        const mappedEvents = data.slice(0, 15).map((post, index) => {
          const isFuture = Math.random() > 0.4;
          const daysOffset = Math.floor(Math.random() * 30) + 1;
          const date = new Date();
          if (isFuture) date.setDate(date.getDate() + daysOffset);
          else date.setDate(date.getDate() - daysOffset);

          return {
            id: post.id,
            title: post.title.charAt(0).toUpperCase() + post.title.slice(1),
            description: post.body,
            location: NGO_LOCATIONS[index % NGO_LOCATIONS.length],
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            isoDate: date,
            category: isFuture ? "Upcoming" : "Past"
          };
        });

        // Sort by date (closest to today first)
        mappedEvents.sort((a, b) => Math.abs(a.isoDate - new Date()) - Math.abs(b.isoDate - new Date()));

        setEvents(mappedEvents);
      } catch (error) {
        console.error("Failed to fetch events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const toggleRegistration = (id) => {
    setRegisteredEvents(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchText.toLowerCase()) ||
                          event.location.toLowerCase().includes(searchText.toLowerCase());
    const matchesCategory = activeFilter === "All" || event.category === activeFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container">
      {/* Navbar Section */}
      <nav className="navbar">
        <h1 className="logo">Impact.NGO</h1>
        <div className="registered-badge">
          Registered Events: <span>{registeredEvents.size}</span>
        </div>
      </nav>

      {/* Hero & Search Sidebar */}
      <section className="toolbar">
        <div className="search-wrapper">
          <input 
            type="text" 
            className="search-input" 
            placeholder="Search events by name or location..." 
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>
        
        <div className="filters">
          {["All", "Upcoming", "Past"].map(filter => (
            <button 
              key={filter}
              className={`filter-btn ${activeFilter === filter ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </section>

      {/* Main Grid */}
      {loading ? (
        <div className="empty-state">Cultivating impact...</div>
      ) : (
        <div className="event-grid">
          {filteredEvents.length > 0 ? (
            filteredEvents.map(event => (
              <div className="event-card" key={event.id}>
                <div className="event-header">
                  <span className="event-category">{event.category}</span>
                  <h3 className="event-title">{event.title}</h3>
                  <div className="event-details">
                    <div className="event-detail-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                      {event.date}
                    </div>
                    <div className="event-detail-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                      {event.location}
                    </div>
                  </div>
                </div>

                <button 
                  className={`register-btn ${registeredEvents.has(event.id) ? 'registered' : ''}`}
                  onClick={() => toggleRegistration(event.id)}
                >
                  {registeredEvents.has(event.id) ? (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      Registered ✅
                    </>
                  ) : (
                    "Register Now"
                  )}
                </button>
              </div>
            ))
          ) : (
            <div className="empty-state">No events found matching your search.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default App;
