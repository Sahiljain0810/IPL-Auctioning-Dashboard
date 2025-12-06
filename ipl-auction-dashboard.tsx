import React, { useState, useEffect } from 'react';
import { Trash2, Plus, TrendingUp, Users, DollarSign, Award } from 'lucide-react';

const IPL_TEAMS = [
  { id: 'RCB', name: 'RCB', color: 'bg-red-600' },
  { id: 'CSK', name: 'CSK', color: 'bg-yellow-500' },
  { id: 'MI', name: 'MI', color: 'bg-blue-600' },
  { id: 'GT', name: 'GT', color: 'bg-gray-700' },
  { id: 'KKR', name: 'KKR', color: 'bg-purple-600' },
  { id: 'DC', name: 'DC', color: 'bg-blue-500' },
  { id: 'PBKS', name: 'PBKS', color: 'bg-red-500' },
  { id: 'RR', name: 'RR', color: 'bg-pink-500' },
];

const INITIAL_BUDGET = 10000000000;

const IPLAuctionDashboard = () => {
  const [teams, setTeams] = useState(() => {
    const saved = localStorage.getItem('ipl-auction-teams');
    return saved ? JSON.parse(saved) : IPL_TEAMS.map(team => ({
      ...team,
      budget: INITIAL_BUDGET,
      players: []
    }));
  });

  const [playerPool, setPlayerPool] = useState(() => {
    const saved = localStorage.getItem('ipl-auction-pool');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'MS Dhoni', category: 'Indian', basePrice: 200000000, sold: false },
      { id: 2, name: 'Virat Kohli', category: 'Indian', basePrice: 200000000, sold: false },
      { id: 3, name: 'Rohit Sharma', category: 'Indian', basePrice: 200000000, sold: false },
      { id: 4, name: 'Jasprit Bumrah', category: 'Indian', basePrice: 200000000, sold: false },
      { id: 5, name: 'Hardik Pandya', category: 'Indian', basePrice: 200000000, sold: false },
      { id: 6, name: 'KL Rahul', category: 'Indian', basePrice: 200000000, sold: false },
      { id: 7, name: 'Ravindra Jadeja', category: 'Indian', basePrice: 200000000, sold: false },
      { id: 8, name: 'Shubman Gill', category: 'Indian', basePrice: 200000000, sold: false },
      { id: 9, name: 'Pat Cummins', category: 'Overseas', basePrice: 200000000, sold: false },
      { id: 10, name: 'Mitchell Starc', category: 'Overseas', basePrice: 200000000, sold: false },
      { id: 11, name: 'Travis Head', category: 'Overseas', basePrice: 200000000, sold: false },
      { id: 12, name: 'Harry Brook', category: 'Overseas', basePrice: 200000000, sold: false },
    ];
  });

  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [currentBid, setCurrentBid] = useState(0);
  const [biddingTeam, setBiddingTeam] = useState('');
  const [lastSale, setLastSale] = useState(null);

  useEffect(() => {
    localStorage.setItem('ipl-auction-teams', JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    localStorage.setItem('ipl-auction-pool', JSON.stringify(playerPool));
  }, [playerPool]);

  const formatCurrency = (amount) => {
    return `₹${(amount / 100000000).toFixed(2)} Cr`;
  };

  const selectPlayerForBidding = (player) => {
    if (!player.sold) {
      setCurrentPlayer(player);
      setCurrentBid(player.basePrice);
      setBiddingTeam('');
    }
  };

  const incrementBid = () => {
    setCurrentBid(prev => prev + 10000000);
  };

  const decrementBid = () => {
    if (currentBid > currentPlayer.basePrice) {
      setCurrentBid(prev => prev - 10000000);
    }
  };

  const soldPlayer = () => {
    if (!biddingTeam || !currentPlayer) return;

    const team = teams.find(t => t.id === biddingTeam);
    if (team.budget < currentBid) {
      alert('Insufficient budget!');
      return;
    }

    setTeams(teams.map(t => {
      if (t.id === biddingTeam) {
        return {
          ...t,
          budget: t.budget - currentBid,
          players: [...t.players, {
            ...currentPlayer,
            purchasePrice: currentBid
          }]
        };
      }
      return t;
    }));

    setPlayerPool(playerPool.map(p => 
      p.id === currentPlayer.id ? { ...p, sold: true } : p
    ));

    setLastSale({
      player: currentPlayer.name,
      team: biddingTeam,
      price: currentBid
    });

    setCurrentPlayer(null);
    setCurrentBid(0);
    setBiddingTeam('');
  };

  const unsoldPlayer = () => {
    setCurrentPlayer(null);
    setCurrentBid(0);
    setBiddingTeam('');
  };

  const removePlayer = (teamId, playerId) => {
    const team = teams.find(t => t.id === teamId);
    const player = team.players.find(p => p.id === playerId);
    
    setTeams(teams.map(t => {
      if (t.id === teamId) {
        return {
          ...t,
          budget: t.budget + player.purchasePrice,
          players: t.players.filter(p => p.id !== playerId)
        };
      }
      return t;
    }));

    setPlayerPool(playerPool.map(p => 
      p.id === playerId ? { ...p, sold: false } : p
    ));
  };

  const resetAuction = () => {
    if (confirm('Reset entire auction? This will clear all data.')) {
      setTeams(IPL_TEAMS.map(team => ({
        ...team,
        budget: INITIAL_BUDGET,
        players: []
      })));
      setPlayerPool(playerPool.map(p => ({ ...p, sold: false })));
      setCurrentPlayer(null);
      setLastSale(null);
      localStorage.removeItem('ipl-auction-teams');
      localStorage.removeItem('ipl-auction-pool');
    }
  };

  const addCustomPlayer = () => {
    const name = prompt('Enter player name:');
    if (!name) return;
    const category = confirm('Is this player Indian? (Cancel for Overseas)') ? 'Indian' : 'Overseas';
    const basePrice = parseInt(prompt('Enter base price (in lakhs, e.g., 20 for ₹20L):', '20')) * 100000;
    
    const newPlayer = {
      id: Date.now(),
      name,
      category,
      basePrice,
      sold: false
    };
    
    setPlayerPool([...playerPool, newPlayer]);
  };

  const totalPlayers = playerPool.length;
  const soldPlayers = playerPool.filter(p => p.sold).length;
  const unsoldPlayers = totalPlayers - soldPlayers;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <Award className="w-12 h-12 text-yellow-400" />
            IPL AUCTION DASHBOARD
            <Award className="w-12 h-12 text-yellow-400" />
          </h1>
          <p className="text-blue-200">Live Player Auction Management System</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm">Total Players</p>
                <p className="text-3xl font-bold text-white">{totalPlayers}</p>
              </div>
              <Users className="w-8 h-8 text-blue-400" />
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-200 text-sm">Sold</p>
                <p className="text-3xl font-bold text-white">{soldPlayers}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-400" />
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-200 text-sm">Unsold</p>
                <p className="text-3xl font-bold text-white">{unsoldPlayers}</p>
              </div>
              <Users className="w-8 h-8 text-yellow-400" />
            </div>
          </div>
          {lastSale && (
            <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
              <div>
                <p className="text-purple-200 text-sm">Last Sale</p>
                <p className="text-lg font-bold text-white truncate">{lastSale.player}</p>
                <p className="text-sm text-blue-300">{lastSale.team} - {formatCurrency(lastSale.price)}</p>
              </div>
            </div>
          )}
        </div>

        {/* Bidding Section */}
        {currentPlayer && (
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg p-6 mb-8 shadow-2xl">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 text-center">
              🔨 PLAYER IN FOCUS 🔨
            </h2>
            <div className="bg-white rounded-lg p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{currentPlayer.name}</h3>
                  <p className="text-gray-600 mb-1">Category: <span className="font-semibold">{currentPlayer.category}</span></p>
                  <p className="text-gray-600">Base Price: <span className="font-semibold">{formatCurrency(currentPlayer.basePrice)}</span></p>
                </div>
                <div>
                  <p className="text-gray-700 text-lg mb-3">Current Bid</p>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={decrementBid} className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-600">-</button>
                    <div className="text-3xl font-bold text-gray-900 flex-1 text-center">{formatCurrency(currentBid)}</div>
                    <button onClick={incrementBid} className="bg-green-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-600">+</button>
                  </div>
                  <select 
                    value={biddingTeam}
                    onChange={(e) => setBiddingTeam(e.target.value)}
                    className="w-full p-3 border-2 border-gray-300 rounded-lg mb-3"
                  >
                    <option value="">Select Bidding Team</option>
                    {teams.map(team => (
                      <option key={team.id} value={team.id}>{team.name}</option>
                    ))}
                  </select>
                  <div className="flex gap-3">
                    <button onClick={soldPlayer} className="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700">SOLD</button>
                    <button onClick={unsoldPlayer} className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-bold hover:bg-gray-700">UNSOLD</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Teams Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {teams.map(team => {
            const indianPlayers = team.players.filter(p => p.category === 'Indian').length;
            const overseasPlayers = team.players.filter(p => p.category === 'Overseas').length;
            const totalSpent = INITIAL_BUDGET - team.budget;

            return (
              <div key={team.id} className="bg-white/10 backdrop-blur-md rounded-lg overflow-hidden border border-white/20 shadow-xl">
                <div className={`${team.color} p-4`}>
                  <h3 className="text-2xl font-bold text-white text-center">{team.name}</h3>
                  <p className="text-white/90 text-center text-sm mt-1">Remaining Budget</p>
                  <p className="text-white font-bold text-center text-xl">{formatCurrency(team.budget)}</p>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                    <div className="bg-blue-500/20 rounded p-2">
                      <p className="text-xs text-blue-200">Indians</p>
                      <p className="text-lg font-bold text-white">{indianPlayers}</p>
                    </div>
                    <div className="bg-green-500/20 rounded p-2">
                      <p className="text-xs text-green-200">Overseas</p>
                      <p className="text-lg font-bold text-white">{overseasPlayers}</p>
                    </div>
                    <div className="bg-purple-500/20 rounded p-2">
                      <p className="text-xs text-purple-200">Total</p>
                      <p className="text-lg font-bold text-white">{team.players.length}</p>
                    </div>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {team.players.map(player => (
                      <div key={player.id} className="bg-white/5 rounded p-2 flex justify-between items-center">
                        <div>
                          <p className="text-white font-semibold text-sm">{player.name}</p>
                          <p className="text-blue-200 text-xs">{formatCurrency(player.purchasePrice)}</p>
                        </div>
                        <button 
                          onClick={() => removePlayer(team.id, player.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  {team.players.length === 0 && (
                    <p className="text-gray-400 text-center text-sm py-8">No players yet</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Player Pool */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-white">Player Pool</h2>
            <div className="flex gap-2">
              <button 
                onClick={addCustomPlayer}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Player
              </button>
              <button 
                onClick={resetAuction}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Reset Auction
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {playerPool.map(player => (
              <div 
                key={player.id}
                className={`rounded-lg p-3 ${player.sold ? 'bg-gray-700/50' : 'bg-white/5 hover:bg-white/10 cursor-pointer'} border border-white/10`}
                onClick={() => !player.sold && selectPlayerForBidding(player)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className={`font-semibold ${player.sold ? 'text-gray-400' : 'text-white'}`}>
                      {player.name}
                    </p>
                    <p className="text-xs text-blue-300">{player.category}</p>
                    <p className="text-xs text-gray-400">{formatCurrency(player.basePrice)}</p>
                  </div>
                  {player.sold && (
                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">SOLD</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IPLAuctionDashboard;