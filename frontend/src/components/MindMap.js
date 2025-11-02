import React, { useState, useEffect } from 'react';
import './MindMap.css';

function MindMap() {
  const [mindMaps, setMindMaps] = useState([]);
  const [currentMap, setCurrentMap] = useState(null);
  const [tiles, setTiles] = useState([]);
  const [connections, setConnections] = useState([]);
  const [showAddMapForm, setShowAddMapForm] = useState(false);
  const [showAddTileForm, setShowAddTileForm] = useState(false);
  const [showConnectionMode, setShowConnectionMode] = useState(false);
  const [selectedTile, setSelectedTile] = useState(null);
  const [draggedTile, setDraggedTile] = useState(null);
  const [newMapTitle, setNewMapTitle] = useState('');
  const [newTile, setNewTile] = useState({
    title: '',
    content: '',
    color: 'blue',
    size: 'medium'
  });

  useEffect(() => {
    fetchMindMaps();
  }, []);

  const fetchMindMaps = async () => {
    try {
      const response = await fetch('/api/mind-maps');
      const data = await response.json();
      setMindMaps(data);
      if (data.length > 0 && !currentMap) {
        selectMap(data[0].id);
      }
    } catch (error) {
      console.error('Błąd pobierania map:', error);
    }
  };

  const selectMap = async (mapId) => {
    try {
      const response = await fetch(`/api/mind-maps/${mapId}`);
      const mapData = await response.json();
      setCurrentMap(mapData);
      setTiles(mapData.tiles || []);
      setConnections(mapData.connections || []);
      setSelectedTile(null);
      setShowConnectionMode(false);
    } catch (error) {
      console.error('Błąd pobierania mapy:', error);
    }
  };

  const handleCreateMap = async () => {
    if (!newMapTitle.trim()) {
      alert('Proszę wpisać nazwę mapy');
      return;
    }

    try {
      const response = await fetch('/api/mind-maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: newMapTitle,
          description: ''
        })
      });
      
      if (!response.ok) {
        throw new Error('Błąd serwera');
      }
      
      const newMap = await response.json();
      setMindMaps([...mindMaps, newMap]);
      selectMap(newMap.id);
      setNewMapTitle('');
      setShowAddMapForm(false);
    } catch (error) {
      console.error('Błąd tworzenia mapy:', error);
      alert('Błąd przy tworzeniu mapy: ' + error.message);
    }
  };

  const handleDeleteMap = async (mapId) => {
    if (!window.confirm('Czy na pewno chcesz usunąć tę mapę myśli?')) return;

    try {
      await fetch(`/api/mind-maps/${mapId}`, { method: 'DELETE' });
      setMindMaps(mindMaps.filter(m => m.id !== mapId));
      if (currentMap?.id === mapId) {
        if (mindMaps.length > 1) {
          const nextMap = mindMaps.find(m => m.id !== mapId);
          selectMap(nextMap.id);
        } else {
          setCurrentMap(null);
          setTiles([]);
          setConnections([]);
        }
      }
    } catch (error) {
      console.error('Błąd usuwania mapy:', error);
      alert('Błąd przy usuwaniu mapy');
    }
  };

  const handleAddTile = async () => {
    if (!currentMap || !newTile.title.trim()) {
      alert('Proszę wpisać tytuł kafelku');
      return;
    }

    try {
      const response = await fetch(`/api/mind-maps/${currentMap.id}/tiles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTile)
      });
      
      if (!response.ok) {
        throw new Error('Błąd serwera');
      }
      
      const createdTile = await response.json();
      setTiles([...tiles, createdTile]);
      setNewTile({ title: '', content: '', color: 'blue', size: 'medium' });
      setShowAddTileForm(false);
    } catch (error) {
      console.error('Błąd dodawania kafelku:', error);
      alert('Błąd przy dodawaniu kafelku');
    }
  };

  const handleDragEnd = async (e, tile) => {
    const boardRect = document.querySelector('.mind-map-board')?.getBoundingClientRect();
    if (!boardRect) return;

    const x = Math.max(0, e.clientX - boardRect.left);
    const y = Math.max(0, e.clientY - boardRect.top);

    try {
      const response = await fetch(`/api/mind-tiles/${tile.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ x, y })
      });
      
      if (!response.ok) {
        throw new Error('Błąd serwera');
      }
      
      const updatedTile = await response.json();
      setTiles(tiles.map(t => t.id === tile.id ? updatedTile : t));
    } catch (error) {
      console.error('Błąd aktualizacji pozycji:', error);
    }
    setDraggedTile(null);
  };

  const handleCreateConnection = async (toTileId) => {
    if (!selectedTile || selectedTile === toTileId) return;

    try {
      const response = await fetch(`/api/mind-maps/${currentMap.id}/connections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from_tile_id: selectedTile,
          to_tile_id: toTileId,
          color: 'gray'
        })
      });
      
      if (!response.ok) {
        throw new Error('Błąd serwera');
      }
      
      const newConnection = await response.json();
      setConnections([...connections, newConnection]);
      setShowConnectionMode(false);
      setSelectedTile(null);
    } catch (error) {
      console.error('Błąd tworzenia połączenia:', error);
      alert('Błąd przy tworzeniu połączenia');
    }
  };

  const handleDeleteConnection = async (connectionId) => {
    try {
      await fetch(`/api/connections/${connectionId}`, { method: 'DELETE' });
      setConnections(connections.filter(c => c.id !== connectionId));
    } catch (error) {
      console.error('Błąd usuwania połączenia:', error);
      alert('Błąd przy usuwaniu połączenia');
    }
  };

  const handleDeleteTile = async (tileId) => {
    if (!window.confirm('Czy na pewno chcesz usunąć ten kafelek?')) return;

    try {
      await fetch(`/api/mind-tiles/${tileId}`, { method: 'DELETE' });
      setTiles(tiles.filter(t => t.id !== tileId));
      setConnections(connections.filter(c => c.from_tile_id !== tileId && c.to_tile_id !== tileId));
      setSelectedTile(null);
    } catch (error) {
      console.error('Błąd usuwania kafelku:', error);
      alert('Błąd przy usuwaniu kafelku');
    }
  };

  const getTilePosition = (tileId) => {
    const tile = tiles.find(t => t.id === tileId);
    return tile ? { x: tile.x + 75, y: tile.y + 50 } : { x: 0, y: 0 };
  };

  const getTileSize = (size) => {
    const sizes = { small: '150px', medium: '200px', large: '250px' };
    return sizes[size] || '200px';
  };

  if (!currentMap && mindMaps.length === 0) {
    return (
      <div className="mind-map-container">
        <div className="mind-map-header">
          <h2>🧠 Mapy Myśli</h2>
          <button 
            className="btn-create-map"
            onClick={() => setShowAddMapForm(true)}
          >
            + Nowa mapa
          </button>
        </div>

        {showAddMapForm && (
          <div className="create-map-form">
            <div>
              <input
                type="text"
                placeholder="Nazwa mapy..."
                value={newMapTitle}
                onChange={(e) => setNewMapTitle(e.target.value)}
                autoFocus
              />
            </div>
            <div className="button-group">
              <button onClick={handleCreateMap} className="btn-confirm">Stwórz</button>
              <button onClick={() => { setShowAddMapForm(false); setNewMapTitle(''); }} className="btn-cancel">Anuluj</button>
            </div>
          </div>
        )}

        <div className="empty-maps">
          Brak map myśli. Stwórz pierwszą mapę!
        </div>
      </div>
    );
  }

  return (
    <div className="mind-map-container">
      {currentMap && (
        <>
          <div className="mind-map-header">
            <div className="map-title">
              <h2>🧠 Mapa: {currentMap.title}</h2>
              <button 
                className="btn-delete-map"
                onClick={() => handleDeleteMap(currentMap.id)}
                title="Usuń mapę"
              >
                🗑️
              </button>
            </div>

            <div className="map-controls">
              <button 
                className={`btn-mode ${showConnectionMode ? 'active' : ''}`}
                onClick={() => setShowConnectionMode(!showConnectionMode)}
              >
                {showConnectionMode ? '✕ Anuluj połączenia' : '🔗 Połącz kafelki'}
              </button>
              <button 
                className="btn-add-tile"
                onClick={() => setShowAddTileForm(!showAddTileForm)}
              >
                {showAddTileForm ? '✕ Anuluj' : '+ Kafelek'}
              </button>
            </div>
          </div>

          <div className="maps-navigation">
            {mindMaps.map(map => (
              <button
                key={map.id}
                className={`map-button ${currentMap.id === map.id ? 'active' : ''}`}
                onClick={() => selectMap(map.id)}
              >
                {map.title}
              </button>
            ))}
            <button 
              className="btn-new-map"
              onClick={() => setShowAddMapForm(true)}
            >
              + Nowa
            </button>
          </div>

          {showAddMapForm && (
            <div className="create-map-form">
              <input
                type="text"
                placeholder="Nazwa nowej mapy..."
                value={newMapTitle}
                onChange={(e) => setNewMapTitle(e.target.value)}
                autoFocus
              />
              <div className="button-group">
                <button onClick={handleCreateMap} className="btn-confirm">Stwórz</button>
                <button onClick={() => { setShowAddMapForm(false); setNewMapTitle(''); }} className="btn-cancel">Anuluj</button>
              </div>
            </div>
          )}

          {showAddTileForm && (
            <div className="add-tile-form">
              <div className="form-group">
                <label>Tytuł kafelku</label>
                <input
                  type="text"
                  placeholder="Wpisz tytuł..."
                  value={newTile.title}
                  onChange={(e) => setNewTile({...newTile, title: e.target.value})}
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Zawartość</label>
                <textarea
                  placeholder="Wpisz zawartość..."
                  value={newTile.content}
                  onChange={(e) => setNewTile({...newTile, content: e.target.value})}
                  rows="3"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Kolor</label>
                  <select 
                    value={newTile.color}
                    onChange={(e) => setNewTile({...newTile, color: e.target.value})}
                  >
                    <option value="blue">Niebieski</option>
                    <option value="red">Czerwony</option>
                    <option value="green">Zielony</option>
                    <option value="yellow">Żółty</option>
                    <option value="purple">Fioletowy</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Rozmiar</label>
                  <select 
                    value={newTile.size}
                    onChange={(e) => setNewTile({...newTile, size: e.target.value})}
                  >
                    <option value="small">Mały</option>
                    <option value="medium">Średni</option>
                    <option value="large">Duży</option>
                  </select>
                </div>
              </div>
              <div className="button-group full-width">
                <button onClick={handleAddTile} className="btn-confirm">Dodaj kafelek</button>
                <button onClick={() => { setShowAddTileForm(false); setNewTile({ title: '', content: '', color: 'blue', size: 'medium' }); }} className="btn-cancel">Anuluj</button>
              </div>
            </div>
          )}

          {showConnectionMode && (
            <div className="connection-info">
              {selectedTile 
                ? `✓ Zaznaczono: "${tiles.find(t => t.id === selectedTile)?.title}". Kliknij na inny kafelek, aby połączyć.`
                : '👆 Kliknij na kafelek, od którego chcesz zacząć połączenie.'}
            </div>
          )}

          <div className="mind-map-board">
            <svg className="connections-canvas">
              {connections.map(conn => {
                const fromPos = getTilePosition(conn.from_tile_id);
                const toPos = getTilePosition(conn.to_tile_id);
                return (
                  <g key={conn.id} className="connection-group">
                    <line
                      x1={fromPos.x}
                      y1={fromPos.y}
                      x2={toPos.x}
                      y2={toPos.y}
                      stroke={conn.color === 'gray' ? '#999' : conn.color}
                      strokeWidth="2"
                      markerEnd="url(#arrowhead)"
                    />
                    <circle
                      cx={fromPos.x}
                      cy={fromPos.y}
                      r="5"
                      fill={conn.color === 'gray' ? '#999' : conn.color}
                      onClick={() => handleDeleteConnection(conn.id)}
                      className="connection-point"
                      title="Kliknij aby usunąć połączenie"
                    />
                  </g>
                );
              })}
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                  <polygon points="0 0, 10 3, 0 6" fill="#999" />
                </marker>
              </defs>
            </svg>

            {tiles.length === 0 ? (
              <div className="empty-board">
                Brak kafelków. Dodaj pierwszy kafelek do mapy!
              </div>
            ) : (
              tiles.map(tile => (
                <div
                  key={tile.id}
                  className={`mind-tile tile-${tile.color} ${selectedTile === tile.id ? 'selected' : ''}`}
                  style={{
                    width: getTileSize(tile.size),
                    left: `${tile.x}px`,
                    top: `${tile.y}px`
                  }}
                  draggable={!showConnectionMode}
                  onDragStart={() => setDraggedTile(tile.id)}
                  onDragEnd={(e) => handleDragEnd(e, tile)}
                  onClick={() => {
                    if (showConnectionMode) {
                      if (selectedTile === tile.id) {
                        setSelectedTile(null);
                      } else if (selectedTile) {
                        handleCreateConnection(tile.id);
                      } else {
                        setSelectedTile(tile.id);
                      }
                    }
                  }}
                >
                  <div className="tile-header">
                    <div className="tile-title">{tile.title}</div>
                    {!showConnectionMode && (
                      <button 
                        className="btn-delete-tile"
                        onClick={() => handleDeleteTile(tile.id)}
                        title="Usuń kafelek"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  {tile.content && (
                    <div className="tile-content">{tile.content}</div>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default MindMap;
