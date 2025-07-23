import React, { useEffect, useState } from 'react';

interface Match {
  id: string;
  opponentName: string;
  result: string | null;
}

interface Player {
  id: string;
  firstName: string | null;
  lastName: string | null;
  matches: Match[];
}

const getPlayers = async (): Promise<Player[]> => {
  const res = await fetch('https://api.example.com/players');
  if (!res.ok) throw new Error('Unable to fetch players');
  return res.json();
};

const getMatch = async (id: string): Promise<Match> => {
  const res = await fetch(`https://api.example.com/matches/${id}`);
  if (!res.ok) throw new Error('Unable to fetch match');
  return res.json();
};

export const App = () => {
  const [players, setPlayers] = useState<(Player & { matches: Match[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const playersData = await getPlayers();

        const playersWithMatches = await Promise.all(
          playersData.map(async (player) => {
            const detailedMatches: Match[] = await Promise.all(
              player.matches.map(async (match) => {
                const fullMatch = await getMatch(match.id);
                return fullMatch;
              })
            );
            return { ...player, matches: detailedMatches };
          })
        );

        setPlayers(playersWithMatches);
        setLoading(false);
      } catch (e: any) {
        setError(e.message);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <div>Loading players...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Tennis Players</h1>
      <ul>
        {players.map((player) => (
          <li key={player.id}>
            <strong>
              {player.firstName || 'Unknown'} {player.lastName || ''}
            </strong>
            <ul>
              {player.matches.length > 0 ? (
                player.matches.map((match) => (
                  <li key={match.id}>
                    vs {match.opponentName} — {match.result || 'Result not available'}
                  </li>
                ))
              ) : (
                <li>No matches found</li>
              )}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
};

